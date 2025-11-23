<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20251123150259 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE claim_request (id INT AUTO_INCREMENT NOT NULL, description LONGTEXT NOT NULL, contact_info VARCHAR(255) NOT NULL, status VARCHAR(50) DEFAULT \'PENDING\' NOT NULL, created_at DATETIME NOT NULL, reviewed_at DATETIME DEFAULT NULL, admin_notes LONGTEXT DEFAULT NULL, lost_item_id INT NOT NULL, claimer_id INT NOT NULL, reviewed_by_id INT DEFAULT NULL, INDEX IDX_AA6C60A126954510 (lost_item_id), INDEX IDX_AA6C60A1DCEC9C2A (claimer_id), INDEX IDX_AA6C60A1FC6B21F1 (reviewed_by_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE claim_request ADD CONSTRAINT FK_AA6C60A126954510 FOREIGN KEY (lost_item_id) REFERENCES lost_item (id)');
        $this->addSql('ALTER TABLE claim_request ADD CONSTRAINT FK_AA6C60A1DCEC9C2A FOREIGN KEY (claimer_id) REFERENCES `user` (id)');
        $this->addSql('ALTER TABLE claim_request ADD CONSTRAINT FK_AA6C60A1FC6B21F1 FOREIGN KEY (reviewed_by_id) REFERENCES `user` (id)');
        $this->addSql('ALTER TABLE lost_item ADD status VARCHAR(50) DEFAULT \'NON_CLAIMED\' NOT NULL');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE claim_request DROP FOREIGN KEY FK_AA6C60A126954510');
        $this->addSql('ALTER TABLE claim_request DROP FOREIGN KEY FK_AA6C60A1DCEC9C2A');
        $this->addSql('ALTER TABLE claim_request DROP FOREIGN KEY FK_AA6C60A1FC6B21F1');
        $this->addSql('DROP TABLE claim_request');
        $this->addSql('ALTER TABLE lost_item DROP status');
    }
}
