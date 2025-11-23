<?php

declare(strict_types=1);

namespace App\EventListener;

use App\Entity\User;
use DateTimeImmutable;
use Lexik\Bundle\JWTAuthenticationBundle\Event\JWTCreatedEvent;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;

#[AsEventListener(event: 'lexik_jwt_authentication.on_jwt_created', method: 'onJWTCreated')]
class JWTCreatedListener
{
    public function onJWTCreated(JWTCreatedEvent $event): void
    {
        $payload = $event->getData();
        $user = $event->getUser();

        if ($user instanceof User) {
            $payload['username'] = $user->getUsername();
        } elseif (\is_object($user) && method_exists($user, 'getUserIdentifier')) {
            $payload['username'] = $user->getUserIdentifier();
        } else {
            $payload['username'] = (string) $user;
        }

        $payload['createdAt'] = (new DateTimeImmutable())->format(DateTimeImmutable::ATOM);

        $event->setData($payload);
    }
}
