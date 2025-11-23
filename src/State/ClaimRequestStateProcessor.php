<?php

declare(strict_types=1);

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\ClaimRequest;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\DependencyInjection\Attribute\AsDecorator;
use Symfony\Component\DependencyInjection\Attribute\AutowireDecorated;
use Symfony\Bundle\SecurityBundle\Security;

#[AsDecorator('api_platform.doctrine.orm.state.persist_processor')]
class ClaimRequestStateProcessor implements ProcessorInterface
{
    public function __construct(
        #[AutowireDecorated]
        private readonly ProcessorInterface $decorated,
        private readonly Security $security,
        private readonly EntityManagerInterface $entityManager,
    ) {}

    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): mixed
    {
        if ($data instanceof ClaimRequest) {
            $user = $this->security->getUser();

            // Pour les nouvelles demandes (POST)
            if ($operation instanceof Post) {
                if ($user === null) {
                    throw new \RuntimeException('Vous devez être connecté pour faire une réclamation.');
                }
                $data->setClaimer($user);
                $data->setStatus('PENDING');

                // Mettre à jour le statut de l'objet perdu
                if ($data->getLostItem()) {
                    $data->getLostItem()->setStatus('UNDER_REVIEW');
                }
            }

            // Pour les modifications par l'admin (PATCH)
            if ($operation instanceof Patch && $user && in_array('ROLE_ADMIN', $user->getRoles())) {
                $data->setReviewedAt(new \DateTimeImmutable());
                $data->setReviewedBy($user);

                // Mettre à jour le statut de l'objet perdu selon la décision
                $lostItem = $data->getLostItem();
                if ($lostItem !== null) {
                    // S'assurer que l'entité est gérée par Doctrine (charger depuis la DB si nécessaire)
                    if (!$this->entityManager->contains($lostItem)) {
                        $lostItemId = $lostItem->getId();
                        if ($lostItemId !== null) {
                            $lostItem = $this->entityManager->find(\App\Entity\LostItem::class, $lostItemId);
                            if ($lostItem !== null) {
                                $data->setLostItem($lostItem);
                            }
                        }
                    }

                    // Mettre à jour le statut seulement si l'entité est chargée
                    if ($lostItem !== null && $this->entityManager->contains($lostItem)) {
                        if ($data->getStatus() === 'APPROVED') {
                            $lostItem->setStatus('RETURNED');
                            $lostItem->setIsClaimed(true);
                        } elseif ($data->getStatus() === 'REJECTED') {
                            $lostItem->setStatus('NON_CLAIMED');
                            $lostItem->setIsClaimed(false);
                        }
                    }
                }
            }
        }

        return $this->decorated->process($data, $operation, $uriVariables, $context);
    }
}
