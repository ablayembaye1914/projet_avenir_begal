# Backend - Association L'Avenir de Bégal

API REST Spring Boot pour la gestion des membres, cotisations et dépenses.

## Stack Technique
- Java 17 + Spring Boot 3.3
- Spring Security + JWT
- Spring Data JPA + Hibernate
- MySQL 8
- Docker

## Démarrage rapide

### Prérequis
- Java 17+, Maven 3.8+, MySQL 8 (ou Docker)

### Avec Docker
```bash
mvn clean package -DskipTests
docker-compose up --build
```

### Sans Docker
```bash
# Créer la base MySQL
mysql -u root -p -e "CREATE DATABASE avenir_begal_db CHARACTER SET utf8mb4;"

# Lancer l'application
mvn spring-boot:run
```

## Accès
| Service | URL |
|---|---|
| API | http://localhost:8080 |
| Swagger UI | http://localhost:8080/swagger-ui.html |

## Compte admin par défaut
```
username: admin
password: Admin@2024
```
⚠️ **Changer le mot de passe en production !**

## Endpoints principaux

### Auth
| Méthode | URL | Description |
|---|---|---|
| POST | /api/auth/login | Connexion |

### Membres
| Méthode | URL | Rôle |
|---|---|---|
| GET | /api/membres | Tous |
| POST | /api/membres | ADMIN |
| PUT | /api/membres/{id} | ADMIN |
| DELETE | /api/membres/{id} | ADMIN |

### Cotisations
| Méthode | URL | Description |
|---|---|---|
| POST | /api/cotisations/initier/{membreId} | Initier paiement Wave |
| GET | /api/cotisations/suivi?mois=6&annee=2026 | Suivi mensuel |
| GET | /api/cotisations/membre/{id} | Historique membre |
| POST | /api/cotisations/config | Définir montant (ADMIN) |

### Dépenses
| Méthode | URL | Rôle |
|---|---|---|
| GET | /api/depenses | Tous |
| POST | /api/depenses | ADMIN |
| PUT | /api/depenses/{id} | ADMIN |
| DELETE | /api/depenses/{id} | ADMIN |

### Trésorerie & Dashboard
| Méthode | URL | Description |
|---|---|---|
| GET | /api/tresorerie | Solde global |
| GET | /api/dashboard | Stats + graphiques |

### Wave
| Méthode | URL | Description |
|---|---|---|
| POST | /api/wave/callback | Webhook Wave |

## Intégration Wave
Configurer dans `application.properties` :
```properties
wave.api.key=VOTRE_CLE_WAVE
wave.beneficiary.number=774215388
```
Implémenter `WaveService.initierPaiement()` avec l'API officielle Wave Sénégal.

## Structure du projet
```
src/main/java/com/avenirbegal/
├── config/          # Sécurité, Swagger, DataInitializer
├── controller/      # AuthController, UtilisateurController, CotisationController...
├── dto/             # Request/Response DTOs
├── entity/          # Utilisateur, Cotisation, Depense, ConfigCotisation...
├── enums/           # Role, StatutPaiement, CategorieDepense
├── exception/       # GlobalExceptionHandler
├── repository/      # Spring Data JPA Repositories
├── security/        # JwtUtils, JwtAuthenticationFilter
└── service/         # Business logic
```
