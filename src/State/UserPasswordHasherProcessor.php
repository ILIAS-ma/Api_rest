<?php

declare(strict_types=1);

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\User;
use Symfony\Component\DependencyInjection\Attribute\AsDecorator;
use Symfony\Component\DependencyInjection\Attribute\AutowireDecorated;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

#[AsDecorator('api_platform.doctrine.orm.state.persist_processor')]
class UserPasswordHasherProcessor implements ProcessorInterface
{
    public function __construct(
        #[AutowireDecorated]
        private readonly ProcessorInterface $decorated,
        private readonly UserPasswordHasherInterface $passwordHasher,
    ) {}

    /**
     * @param User|null $data
     */
    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): mixed
    {
        if ($data instanceof User) {
            // Note: getRoles() ajoute automatiquement ROLE_USER pour tous les utilisateurs
            // La propriété $roles est initialisée à [] par défaut dans l'entité
            // Donc tous les nouveaux utilisateurs auront ROLE_USER par défaut

            // Hasher le mot de passe si fourni
            if (null !== $data->getPlainPassword() && '' !== $data->getPlainPassword()) {
                $hashedPassword = $this->passwordHasher->hashPassword($data, $data->getPlainPassword());
                $data->setPassword($hashedPassword);
                $data->eraseCredentials();
            }
        }

        return $this->decorated->process($data, $operation, $uriVariables, $context);
    }
}
