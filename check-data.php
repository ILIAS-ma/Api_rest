<?php

$host = '127.0.0.1';
$port = 3306;
$user = 'root';
$password = '';
$database = 'Api_rest';

try {
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=$database;charset=utf8mb4", $user, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);

    echo "=== Vérification des données ===\n\n";

    // Compter les utilisateurs
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM `user`");
    $userCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    echo "✅ Utilisateurs: $userCount\n";

    // Afficher les utilisateurs
    $stmt = $pdo->query("SELECT id, email, username, roles FROM `user`");
    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($users as $user) {
        echo "   - {$user['email']} ({$user['username']}) - {$user['roles']}\n";
    }

    echo "\n";

    // Compter les objets perdus
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM lost_item");
    $itemCount = $stmt->fetch(PDO::FETCH_ASSOC)['count'];
    echo "✅ Objets perdus: $itemCount\n";

    // Afficher les objets perdus
    $stmt = $pdo->query("SELECT li.id, li.name, li.estimated_value, li.is_claimed, u.email as author_email FROM lost_item li JOIN `user` u ON li.author_id = u.id");
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($items as $item) {
        $claimed = $item['is_claimed'] ? '✓ Réclamé' : '✗ Non réclamé';
        echo "   - {$item['name']} ({$item['estimated_value']}€) - {$claimed} - Par: {$item['author_email']}\n";
    }

    echo "\n✅ Toutes les données sont présentes!\n";
} catch (PDOException $e) {
    echo "❌ Erreur: " . $e->getMessage() . "\n";
    exit(1);
}


