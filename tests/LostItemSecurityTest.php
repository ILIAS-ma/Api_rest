<?php

declare(strict_types=1);

namespace App\Tests;

use App\Entity\LostItem;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

class LostItemSecurityTest extends WebTestCase
{
    private EntityManagerInterface $entityManager;
    private UserPasswordHasherInterface $passwordHasher;

    protected function setUp(): void
    {
        $kernel = self::bootKernel();
        $this->entityManager = $kernel->getContainer()
            ->get('doctrine')
            ->getManager();
        $this->passwordHasher = $kernel->getContainer()
            ->get(UserPasswordHasherInterface::class);
    }

    public function testCreateLostItemWithoutTokenReturns401(): void
    {
        $client = static::createClient();

        $client->request(
            'POST',
            '/api/lost_items',
            [],
            [],
            ['CONTENT_TYPE' => 'application/json'],
            json_encode([
                'name' => 'Test Item',
                'description' => 'Test Description',
            ])
        );

        $this->assertResponseStatusCodeSame(401);
    }

    public function testCreateLostItemWithValidTokenReturns201(): void
    {
        $client = static::createClient();

        // Créer un utilisateur de test
        $user = new User();
        $user->setEmail('test@example.com');
        $user->setUsername('testuser');
        $hashedPassword = $this->passwordHasher->hashPassword($user, 'password123');
        $user->setPassword($hashedPassword);

        $this->entityManager->persist($user);
        $this->entityManager->flush();

        // Obtenir un token
        $client->request(
            'POST',
            '/api/login',
            [],
            [],
            ['CONTENT_TYPE' => 'application/json'],
            json_encode([
                'email' => 'test@example.com',
                'password' => 'password123',
            ])
        );

        $this->assertResponseIsSuccessful();
        $response = json_decode($client->getResponse()->getContent(), true);
        $token = $response['token'];

        // Créer un LostItem avec le token
        $client->request(
            'POST',
            '/api/lost_items',
            [],
            [],
            [
                'CONTENT_TYPE' => 'application/json',
                'HTTP_AUTHORIZATION' => 'Bearer ' . $token,
            ],
            json_encode([
                'name' => 'Test Item',
                'description' => 'Test Description',
            ])
        );

        $this->assertResponseStatusCodeSame(201);
        $response = json_decode($client->getResponse()->getContent(), true);
        $this->assertArrayHasKey('id', $response);
        $this->assertArrayHasKey('name', $response);
        $this->assertEquals('Test Item', $response['name']);
        $this->assertArrayHasKey('author', $response);
        $this->assertEquals($user->getId(), $response['author']['id']);

        // Nettoyer
        $lostItem = $this->entityManager->getRepository(LostItem::class)
            ->find($response['id']);
        if ($lostItem) {
            $this->entityManager->remove($lostItem);
        }
        $this->entityManager->remove($user);
        $this->entityManager->flush();
    }

    public function testGetLostItemsWithoutTokenIsPublic(): void
    {
        $client = static::createClient();

        $client->request('GET', '/api/lost_items');

        // GET est public selon la configuration
        $this->assertResponseIsSuccessful();
    }

    protected function tearDown(): void
    {
        parent::tearDown();
        $this->entityManager->close();
    }
}
