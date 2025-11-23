<?php

declare(strict_types=1);

namespace App\Entity;

use ApiPlatform\Metadata as Api;
use App\Repository\UserRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Validator\Constraints\UniqueEntity;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Serializer\Annotation\SerializedName;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;

#[ORM\Entity(repositoryClass: UserRepository::class)]
#[ORM\Table(name: '`user`')]
#[UniqueEntity(fields: ['email'], message: 'Cette adresse email est déjà utilisée.')]
#[Api\ApiResource(
    normalizationContext: ['groups' => ['user:read']],
    denormalizationContext: ['groups' => ['user:write']],
    operations: [
        new Api\GetCollection(security: "is_granted('ROLE_ADMIN')"),
        new Api\Get(security: "is_granted('ROLE_ADMIN') or object == user"),
        new Api\Post(),
        new Api\Patch(security: "object == user"),
        new Api\Delete(security: "is_granted('ROLE_ADMIN')")
    ]
)]
class User implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['user:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 180, unique: true)]
    #[Assert\NotBlank(groups: ['user:write'])]
    #[Assert\Email]
    #[Groups(['user:read', 'user:write'])]
    private ?string $email = null;

    #[ORM\Column(type: Types::JSON)]
    #[Groups(['user:read'])]
    private array $roles = [];

    #[ORM\Column(length: 255)]
    private ?string $password = null;

    #[SerializedName('password')]
    #[Groups(['user:write'])]
    #[Assert\NotBlank(groups: ['user:write'])]
    #[Assert\Length(min: 8, max: 255, groups: ['user:write'])]
    private ?string $plainPassword = null;

    #[ORM\Column(length: 50)]
    #[Assert\NotBlank]
    #[Groups(['user:read', 'user:write', 'lost_item:read'])]
    private ?string $username = null;

    /**
     * @var Collection<int, LostItem>
     */
    #[ORM\OneToMany(mappedBy: 'author', targetEntity: LostItem::class, orphanRemoval: false)]
    private Collection $lostItems;

    public function __construct()
    {
        $this->lostItems = new ArrayCollection();
    }

    public function __toString(): string
    {
        return $this->username
            ?? $this->email
            ?? 'user';
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getEmail(): ?string
    {
        return $this->email;
    }

    public function setEmail(string $email): self
    {
        $this->email = $email;

        return $this;
    }

    /**
     * @return list<string>
     */
    public function getRoles(): array
    {
        $roles = $this->roles;
        $roles[] = 'ROLE_USER';

        return array_values(array_unique($roles));
    }

    /**
     * @param list<string> $roles
     */
    public function setRoles(array $roles): self
    {
        $this->roles = $roles;

        return $this;
    }

    public function getPassword(): string
    {
        return $this->password ?? '';
    }

    public function setPassword(string $password): self
    {
        $this->password = $password;

        return $this;
    }

    public function getPlainPassword(): ?string
    {
        return $this->plainPassword;
    }

    public function setPlainPassword(?string $plainPassword): self
    {
        $this->plainPassword = $plainPassword;

        return $this;
    }

    public function getUsername(): ?string
    {
        return $this->username;
    }

    public function setUsername(string $username): self
    {
        $this->username = $username;

        return $this;
    }

    public function eraseCredentials(): void
    {
        $this->plainPassword = null;
    }

    public function getUserIdentifier(): string
    {
        return $this->email ?? '';
    }

    /**
     * @return Collection<int, LostItem>
     */
    public function getLostItems(): Collection
    {
        return $this->lostItems;
    }

    public function addLostItem(LostItem $lostItem): self
    {
        if (!$this->lostItems->contains($lostItem)) {
            $this->lostItems->add($lostItem);
            $lostItem->setAuthor($this);
        }

        return $this;
    }

    public function removeLostItem(LostItem $lostItem): self
    {
        if ($this->lostItems->removeElement($lostItem)) {
            if ($lostItem->getAuthor() === $this) {
                $lostItem->setAuthor(null);
            }
        }

        return $this;
    }
}
