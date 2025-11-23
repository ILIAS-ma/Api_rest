<?php

declare(strict_types=1);

namespace App\Entity;

use ApiPlatform\Doctrine\Orm\Filter\BooleanFilter;
use ApiPlatform\Doctrine\Orm\Filter\DateFilter;
use ApiPlatform\Doctrine\Orm\Filter\ExistsFilter;
use ApiPlatform\Doctrine\Orm\Filter\RangeFilter;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use ApiPlatform\Metadata as Api;
use App\Repository\LostItemRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: LostItemRepository::class)]
#[Api\ApiResource(
    normalizationContext: ['groups' => ['lost_item:read']],
    denormalizationContext: ['groups' => ['lost_item:write']],
    operations: [
        new Api\GetCollection(),
        new Api\Get(),
        new Api\Post(
            security: "is_granted('ROLE_USER')",
            validationContext: ['groups' => ['lost_item:write']]
        ),
        new Api\Patch(
            security: "object.getAuthor() == user",
            securityPostDenormalize: "object.getAuthor() == user",
            validationContext: ['groups' => ['lost_item:write', 'lost_item:update']]
        ),
        new Api\Put(
            security: "object.getAuthor() == user",
            securityPostDenormalize: "object.getAuthor() == user",
            validationContext: ['groups' => ['lost_item:write', 'lost_item:update']]
        ),
        new Api\Delete(security: "object.getAuthor() == user")
    ]
)]
#[Api\ApiFilter(DateFilter::class, properties: ['foundAt' => DateFilter::INCLUDE_NULL_BEFORE_AND_AFTER])]
#[Api\ApiFilter(ExistsFilter::class, properties: ['photoUrl'])]
#[Api\ApiFilter(BooleanFilter::class, properties: ['isClaimed'])]
#[Api\ApiFilter(SearchFilter::class, properties: ['name' => 'partial', 'author.email' => 'exact', 'status' => 'exact'])]
class LostItem
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['lost_item:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 255)]
    #[Assert\NotBlank(groups: ['lost_item:write'])]
    #[Groups(['lost_item:read', 'lost_item:write'])]
    private ?string $name = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    #[Groups(['lost_item:read', 'lost_item:write'])]
    private ?string $description = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    #[Groups(['lost_item:read', 'lost_item:write'])]
    private ?\DateTimeImmutable $foundAt = null;

    #[ORM\Column(type: Types::BOOLEAN, options: ['default' => false])]
    #[Groups(['lost_item:read', 'lost_item:write'])]
    private bool $isClaimed = false;

    #[ORM\Column(length: 50, options: ['default' => 'NON_CLAIMED'])]
    #[Groups(['lost_item:read', 'lost_item:write'])]
    private string $status = 'NON_CLAIMED'; // NON_CLAIMED, UNDER_REVIEW, RETURNED, REJECTED

    #[ORM\Column(length: 255, nullable: true)]
    #[Groups(['lost_item:read', 'lost_item:write'])]
    private ?string $photoUrl = null;

    #[ORM\ManyToOne(inversedBy: 'lostItems')]
    #[ORM\JoinColumn(nullable: false)]
    #[Assert\NotNull(groups: ['lost_item:update'])]
    #[Groups(['lost_item:read'])]
    private ?User $author = null;

    #[ORM\OneToOne(targetEntity: MediaObject::class, cascade: ['persist', 'remove'])]
    #[ORM\JoinColumn(nullable: true)]
    #[Groups(['lost_item:read', 'lost_item:write'])]
    private ?MediaObject $image = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getName(): ?string
    {
        return $this->name;
    }

    public function setName(string $name): self
    {
        $this->name = $name;

        return $this;
    }

    public function getDescription(): ?string
    {
        return $this->description;
    }

    public function setDescription(?string $description): self
    {
        $this->description = $description;

        return $this;
    }

    public function getFoundAt(): ?\DateTimeImmutable
    {
        return $this->foundAt;
    }

    public function setFoundAt(?\DateTimeImmutable $foundAt): self
    {
        $this->foundAt = $foundAt;

        return $this;
    }

    public function isClaimed(): bool
    {
        return $this->isClaimed;
    }

    public function setIsClaimed(bool $isClaimed): self
    {
        $this->isClaimed = $isClaimed;

        return $this;
    }

    public function getPhotoUrl(): ?string
    {
        return $this->photoUrl;
    }

    public function setPhotoUrl(?string $photoUrl): self
    {
        $this->photoUrl = $photoUrl;

        return $this;
    }

    public function getAuthor(): ?User
    {
        return $this->author;
    }

    public function setAuthor(?User $author): self
    {
        $this->author = $author;

        return $this;
    }

    public function getImage(): ?MediaObject
    {
        return $this->image;
    }

    public function setImage(?MediaObject $image): self
    {
        $this->image = $image;

        if ($image !== null && $image->getLostItem() !== $this) {
            $image->setLostItem($this);
        }

        return $this;
    }

    public function getStatus(): string
    {
        return $this->status;
    }

    public function setStatus(string $status): self
    {
        $this->status = $status;
        return $this;
    }

    public function getStatusLabel(): string
    {
        return match ($this->status) {
            'NON_CLAIMED' => 'Non réclamé',
            'UNDER_REVIEW' => 'En vérification',
            'RETURNED' => 'Rendu',
            'REJECTED' => 'Réclamation refusée',
            default => 'Inconnu',
        };
    }
}
