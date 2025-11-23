# API REST Lost & Found - Symfony 7 + API Platform 3

API REST sécurisée avec JWT pour la gestion d'objets perdus et trouvés.

## 🚀 Technologies

-   **Symfony 7.3**
-   **API Platform 3.3**
-   **PostgreSQL 16**
-   **Lexik JWT Authentication Bundle 3.1**
-   **Doctrine ORM 3.5**

## 📋 Prérequis

-   PHP 8.2+
-   Composer
-   Docker Desktop (pour PostgreSQL)
-   Extensions PHP : `pdo_pgsql`, `pgsql`, `openssl`

## 🔧 Installation

### 1. Cloner et installer les dépendances

```bash
composer install
```

### 2. Configuration de la base de données

Voir le fichier [DATABASE_SETUP.md](DATABASE_SETUP.md) pour les instructions détaillées.

**Résumé rapide :**

1. Mettez à jour `.env` :

    ```env
    DATABASE_URL="postgresql://app:!ChangeMe!@127.0.0.1:5432/app?serverVersion=16&charset=utf8"
    ```

2. Démarrez PostgreSQL :

    ```bash
    docker compose up -d database
    ```

3. Générez les clés JWT :

    ```bash
    php bin/console lexik:jwt:generate-keypair
    ```

4. Créez et appliquez les migrations :
    ```bash
    php bin/console make:migration
    php bin/console doctrine:migrations:migrate
    ```

## 📚 Structure de l'API

### Endpoints

#### Authentification

-   `POST /api/login` - Connexion (retourne un JWT)

#### Utilisateurs (`/api/users`)

-   `GET /api/users` - Liste (nécessite `ROLE_ADMIN`)
-   `GET /api/users/{id}` - Détails (admin ou propriétaire)
-   `POST /api/users` - Création (public)
-   `PATCH /api/users/{id}` - Modification (propriétaire uniquement)
-   `DELETE /api/users/{id}` - Suppression (nécessite `ROLE_ADMIN`)

#### Objets Perdus (`/api/lost_items`)

-   `GET /api/lost_items` - Liste (public)
-   `GET /api/lost_items/{id}` - Détails (public)
-   `POST /api/lost_items` - Création (nécessite `ROLE_USER`)
-   `PATCH /api/lost_items/{id}` - Modification (propriétaire uniquement)
-   `PUT /api/lost_items/{id}` - Modification complète (propriétaire uniquement)
-   `DELETE /api/lost_items/{id}` - Suppression (propriétaire uniquement)

### Filtres disponibles pour `/api/lost_items`

1. **DateFilter** sur `foundAt` :

    ```
    GET /api/lost_items?foundAt[after]=2024-01-01
    GET /api/lost_items?foundAt[before]=2024-12-31
    GET /api/lost_items?foundAt[strictly_after]=2024-01-01
    GET /api/lost_items?foundAt[strictly_before]=2024-12-31
    ```

2. **ExistsFilter** sur `photoUrl` :

    ```
    GET /api/lost_items?exists[photoUrl]=true
    GET /api/lost_items?exists[photoUrl]=false
    ```

3. **BooleanFilter** sur `isClaimed` :

    ```
    GET /api/lost_items?isClaimed=true
    GET /api/lost_items?isClaimed=false
    ```

4. **SearchFilter** :
    ```
    GET /api/lost_items?name=portefeuille
    GET /api/lost_items?author.email=user@example.com
    ```

## 🔐 Authentification JWT

### Obtenir un token

```bash
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

Réponse :

```json
{
    "token": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### Utiliser le token

```bash
curl -X GET http://localhost:8000/api/lost_items \
  -H "Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc..."
```

## 📊 Schéma de Base de Données

### Table `user`

| Colonne    | Type         | Description                 |
| ---------- | ------------ | --------------------------- |
| `id`       | INT          | Primary Key, Auto Increment |
| `email`    | VARCHAR(180) | Unique, Not Null            |
| `roles`    | JSON         | Not Null, Default: []       |
| `password` | VARCHAR(255) | Not Null (Hashed)           |
| `username` | VARCHAR(50)  | Not Null                    |

### Table `lost_item`

| Colonne       | Type         | Description                          |
| ------------- | ------------ | ------------------------------------ |
| `id`          | INT          | Primary Key, Auto Increment          |
| `name`        | VARCHAR(255) | Not Null                             |
| `description` | TEXT         | Nullable                             |
| `found_at`    | DATETIME     | Nullable                             |
| `is_claimed`  | BOOLEAN      | Default: false                       |
| `photo_url`   | VARCHAR(255) | Nullable                             |
| `author_id`   | INT          | Foreign Key vers `user.id`, Not Null |

## 🛠️ Développement

### Démarrer le serveur

```bash
symfony server:start
# ou
php -S localhost:8000 -t public
```

### Documentation API

Une fois le serveur démarré, accédez à :

-   **Swagger UI** : http://localhost:8000/api/docs
-   **ReDoc** : http://localhost:8000/api/docs?ui=re_doc
-   **OpenAPI JSON** : http://localhost:8000/api/docs.json

### Tests

```bash
# Valider le schéma de base de données
php bin/console doctrine:schema:validate

# Voir les migrations en attente
php bin/console doctrine:migrations:status

# Créer un utilisateur de test
php bin/console doctrine:fixtures:load
```

## 📝 Notes Importantes

1. **Mot de passe** : Le champ `password` dans l'API doit être envoyé comme `password` dans le JSON, mais il sera automatiquement hashé par `UserPasswordHasherProcessor`.

2. **Auteur automatique** : Lors de la création d'un `LostItem`, l'auteur est automatiquement défini à l'utilisateur connecté via `securityPostDenormalize`.

3. **JWT Payload** : Le token JWT contient `username` et `createdAt` en plus des champs standards.

4. **CORS** : Configuré pour accepter les requêtes depuis `localhost` et `127.0.0.1`.

## 🐛 Dépannage

Voir [DATABASE_SETUP.md](DATABASE_SETUP.md) pour les problèmes de connexion à la base de données.

## 📄 Licence

Proprietary
