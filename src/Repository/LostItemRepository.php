<?php

declare(strict_types=1);

namespace App\Repository;

use App\Entity\LostItem;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<LostItem>
 *
 * @method LostItem|null find($id, $lockMode = null, $lockVersion = null)
 * @method LostItem|null findOneBy(array $criteria, array $orderBy = null)
 * @method LostItem[]    findAll()
 * @method LostItem[]    findBy(array $criteria, array $orderBy = null, $limit = null, $offset = null)
 */
class LostItemRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, LostItem::class);
    }

    public function save(LostItem $entity, bool $flush = true): void
    {
        $entityManager = $this->getEntityManager();
        $entityManager->persist($entity);

        if ($flush) {
            $entityManager->flush();
        }
    }

    public function remove(LostItem $entity, bool $flush = true): void
    {
        $entityManager = $this->getEntityManager();
        $entityManager->remove($entity);

        if ($flush) {
            $entityManager->flush();
        }
    }
}