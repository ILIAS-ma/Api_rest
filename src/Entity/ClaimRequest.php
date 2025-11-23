<?php

declare(strict_types=1);

namespace App\Entity;

use ApiPlatform\Metadata as Api;
use App\Repository\ClaimRequestRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: ClaimRequestRepository::class)]
#[Api\ApiResource(
    normalizationContext: ['groups' => ['claim_request:read']],
    denormalizationContext: ['groups' => ['claim_request:write']],
    operations: [
        new Api\GetCollection(security: "is_granted('ROLE_ADMIN')"),
        new Api\Get(security: "is_granted('ROLE_ADMIN') or object.claimer == user"),
        new Api\Post(security: "is_granted('ROLE_USER')"),
        new Api\Patch(security: "is_granted('ROLE_ADMIN')"),
        new Api\Delete(security: "is_granted('ROLE_ADMIN')")
    ]
)]
class ClaimRequest
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['claim_request:read'])]
    private ?int $id = null;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(nullable: false)]
    #[Assert\NotNull]
    #[Groups(['claim_request:read', 'claim_request:write'])]
    private ?LostItem $lostItem = null;

    #[ORM\ManyToOne]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['claim_request:read'])]
    private ?User $claimer = null;

    #[ORM\Column(type: Types::TEXT)]
    #[Assert\NotBlank]
    #[Groups(['claim_request:read', 'claim_request:write'])]
    private ?string $description = null;

    #[ORM\Column(length: 255)]
    #[Assert\NotBlank]
    #[Groups(['claim_request:read', 'claim_request:write'])]
    private ?string $contactInfo = null;

    #[ORM\Column(length: 50, options: ['default' => 'PENDING'])]
    #[Groups(['claim_request:read', 'claim_request:write'])]
    private string $status = 'PENDING'; // PENDING, APPROVED, REJECTED

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    #[Groups(['claim_request:read'])]
    private ?\DateTimeImmutable $createdAt = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    #[Groups(['claim_request:read'])]
    private ?\DateTimeImmutable $reviewedAt = null;

    #[ORM\ManyToOne]
    #[Groups(['claim_request:read'])]
    private ?User $reviewedBy = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    #[Groups(['claim_request:read', 'claim_request:write'])]
    private ?string $adminNotes = null;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getLostItem(): ?LostItem
    {
        return $this->lostItem;
    }

    public function setLostItem(?LostItem $lostItem): self
    {
        $this->lostItem = $lostItem;
        return $this;
    }

    public function getClaimer(): ?User
    {
        return $this->claimer;
    }

    public function setClaimer(?User $claimer): self
    {
        $this->claimer = $claimer;
        return $this;
    }

    public function getDescription(): ?string
    {
        return $this->description;
    }

    public function setDescription(string $description): self
    {
        $this->description = $description;
        return $this;
    }

    public function getContactInfo(): ?string
    {
        return $this->contactInfo;
    }

    public function setContactInfo(string $contactInfo): self
    {
        $this->contactInfo = $contactInfo;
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
            'PENDING' => 'En attente',
            'APPROVED' => 'Approuvée',
            'REJECTED' => 'Refusée',
            default => 'Inconnu',
        };
    }

    public function getCreatedAt(): ?\DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function getReviewedAt(): ?\DateTimeImmutable
    {
        return $this->reviewedAt;
    }

    public function setReviewedAt(?\DateTimeImmutable $reviewedAt): self
    {
        $this->reviewedAt = $reviewedAt;
        return $this;
    }

    public function getReviewedBy(): ?User
    {
        return $this->reviewedBy;
    }

    public function setReviewedBy(?User $reviewedBy): self
    {
        $this->reviewedBy = $reviewedBy;
        return $this;
    }

    public function getAdminNotes(): ?string
    {
        return $this->adminNotes;
    }

    public function setAdminNotes(?string $adminNotes): self
    {
        $this->adminNotes = $adminNotes;
        return $this;
    }
}


