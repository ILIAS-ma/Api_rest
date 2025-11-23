<?php

declare(strict_types=1);

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\Metadata\Post;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\LostItem;
use Symfony\Component\DependencyInjection\Attribute\AsDecorator;
use Symfony\Component\DependencyInjection\Attribute\AutowireDecorated;
use Symfony\Bundle\SecurityBundle\Security;

#[AsDecorator('api_platform.doctrine.orm.state.persist_processor')]
class LostItemStateProcessor implements ProcessorInterface
{
    public function __construct(
        #[AutowireDecorated]
        private readonly ProcessorInterface $decorated,
        private readonly Security $security,
    ) {}

    /**
     * @param LostItem|null $data
     */
    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): mixed
    {
        // Intercepte uniquement l'opération POST (création)
        if ($data instanceof LostItem && $operation instanceof Post) {
            $user = $this->security->getUser();

            // Assignation automatique de l'utilisateur connecté comme auteur
            if ($user === null) {
                throw new \RuntimeException('Vous devez être connecté pour créer un objet perdu.');
            }

            // Toujours définir l'auteur pour les nouvelles créations
            $data->setAuthor($user);
        }

        return $this->decorated->process($data, $operation, $uriVariables, $context);
    }
}
