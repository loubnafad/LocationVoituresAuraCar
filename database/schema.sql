
CREATE DATABASE IF NOT EXISTS location_voitures;
USE location_voitures;

CREATE TABLE utilisateur (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    telephone VARCHAR(20) NULL,
    mot_de_passe VARCHAR(255) NULL,
    role ENUM('visiteur','client','co_admin','admin','convoyeur')
        NOT NULL DEFAULT 'visiteur',
    statut_compte ENUM('Actif','Inactif','Bloque','En_Attente')
        NOT NULL DEFAULT 'En_Attente',
    points_fidelite INT NULL DEFAULT NULL,
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE candidature (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_candidat INT NOT NULL,
    id_traiter_par INT NULL,
    date_candidature DATETIME DEFAULT CURRENT_TIMESTAMP,
    copie_permis VARCHAR(255) NOT NULL,
    experience TEXT,
    statut_candidature ENUM('En_Attente','Acceptee','Refusee','Annulee')
        NOT NULL DEFAULT 'En_Attente',
    FOREIGN KEY (id_candidat) REFERENCES utilisateur(id),
    FOREIGN KEY (id_traiter_par) REFERENCES utilisateur(id)
);

CREATE TABLE voiture (
    id INT AUTO_INCREMENT PRIMARY KEY,
    marque VARCHAR(100) NOT NULL,
    modele VARCHAR(100) NOT NULL,
    immatriculation VARCHAR(50) NOT NULL UNIQUE,
    nbPlaces INT NULL,
    carburant ENUM('Essence','Diesel','Hybride','Electrique') NULL,
    boiteVitesse ENUM('Manuelle','Automatique') NULL,
    description TEXT NULL,
    prixParJour DECIMAL(10,2) NOT NULL CHECK (prixParJour >= 0),
    CategorieVoiture ENUM('Ville','Mariage','Montagne','VIP') NOT NULL,
    StatutVoiture ENUM(
        'Disponible','Reservee','En_Location',
        'En_Maintenance','Indisponible'
    ) NOT NULL DEFAULT 'Disponible'
);

CREATE TABLE voiture_image (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_voiture INT NOT NULL,
    chemin VARCHAR(255) NOT NULL,
    ordre INT NOT NULL DEFAULT 0,
    est_principale BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (id_voiture) REFERENCES voiture(id) ON DELETE CASCADE
);

CREATE TABLE code_promo (
    codePromo VARCHAR(50) PRIMARY KEY,
    reduction DECIMAL(5,2) NOT NULL CHECK (reduction > 0 AND reduction <= 100),
    dateExpiration DATE NOT NULL,
    actif BOOLEAN NOT NULL DEFAULT TRUE,
    id_admin INT NOT NULL,
    id_client INT NULL,
    FOREIGN KEY (id_admin) REFERENCES utilisateur(id),
    FOREIGN KEY (id_client) REFERENCES utilisateur(id)
);

CREATE TABLE reservation (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_client INT NOT NULL,
    id_traite_par INT NULL,
    role_traite_par ENUM('admin', 'co_admin') NULL,
    dateCreation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    dateTraitement DATETIME NULL,
    id_voiture INT NOT NULL,
    codePromo VARCHAR(50) NULL,
    dateDebut DATE NOT NULL,
    dateFin DATE NOT NULL,
    montantTotal DECIMAL(10,2) NOT NULL CHECK (montantTotal >= 0),
    statutReservation ENUM(
        'En_Attente',
        'Confirmee',
        'Refusee',
        'Annulee'
    ) NOT NULL DEFAULT 'En_Attente',
    montantAcompte DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (montantAcompte >= 0),
    montantRestant DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (montantRestant >= 0),
    codeSerie VARCHAR(100) UNIQUE,
    villeLivraison VARCHAR(100) NOT NULL,
    adresseLivraison VARCHAR(255) NOT NULL,
    dateLivraison DATETIME NOT NULL,
    CHECK (dateFin > dateDebut),
    FOREIGN KEY (id_client) REFERENCES utilisateur(id),
    FOREIGN KEY (id_traite_par) REFERENCES utilisateur(id),
    FOREIGN KEY (id_voiture) REFERENCES voiture(id),
    FOREIGN KEY (codePromo) REFERENCES code_promo(codePromo)
);

CREATE TABLE notification (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_destinataire INT NOT NULL,
    id_reservation INT NULL,
    titre VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(30) NOT NULL,
    date_envoi DATETIME DEFAULT CURRENT_TIMESTAMP,
    statut_notification ENUM('Non_lue','Lue')
        NOT NULL DEFAULT 'Non_lue',
    FOREIGN KEY (id_destinataire) REFERENCES utilisateur(id),
    FOREIGN KEY (id_reservation) REFERENCES reservation(id)
);

CREATE TABLE paiement (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_reservation INT NOT NULL,
    id_demande_par INT NOT NULL,
    role_demande_par ENUM('client', 'visiteur') NOT NULL,
    montant DECIMAL(10,2) NOT NULL CHECK (montant >= 0),
    datePaiement DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    modePaiement ENUM('par carte', 'par especes') NOT NULL,
    referenceCMI VARCHAR(100),
    statutPaiement ENUM(
        'En_Attente',
        'Accepte',
        'Refuse',
        'Rembourse'
    ) NOT NULL DEFAULT 'En_Attente',
    id_traite_par INT NULL,
    role_traite_par ENUM('admin', 'co_admin') NULL,
    dateTraitement DATETIME NULL,
    motifRefus VARCHAR(500) NULL,
    FOREIGN KEY (id_demande_par) REFERENCES utilisateur(id),
    FOREIGN KEY (id_traite_par) REFERENCES utilisateur(id),
    FOREIGN KEY (id_reservation) REFERENCES reservation(id)
);

CREATE TABLE annulation (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_reservation INT NOT NULL,
    id_demande_par INT NOT NULL,
    role_demande_par ENUM('client', 'visiteur') NOT NULL,
    dateAnnulation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    montantRembourse DECIMAL(10,2) NOT NULL DEFAULT 0
        CHECK (montantRembourse >= 0),
    motif TEXT NULL,
    statutAnnulation ENUM(
        'En_Attente',
        'Acceptee',
        'Refusee'
    ) NOT NULL DEFAULT 'En_Attente',
    id_traite_par INT NULL,
    role_traite_par ENUM('admin', 'co_admin') NULL,
    dateTraitement DATETIME NULL,
    FOREIGN KEY (id_demande_par) REFERENCES utilisateur(id),
    FOREIGN KEY (id_traite_par) REFERENCES utilisateur(id),
    FOREIGN KEY (id_reservation) REFERENCES reservation(id)
);

CREATE TABLE remboursement (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_annulation INT NOT NULL UNIQUE,
    montant DECIMAL(10,2) NOT NULL CHECK (montant >= 0),
    dateRemboursement DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    referenceCMI VARCHAR(100),
    statutRemboursement ENUM(
        'En_Attente',
        'Effectue',
        'Refuse'
    ) NOT NULL DEFAULT 'En_Attente',
    id_traite_par INT NULL,
    role_traite_par ENUM('admin', 'co_admin') NULL,
    dateTraitement DATETIME NULL,
    motifRefus VARCHAR(500) NULL,
    FOREIGN KEY (id_traite_par) REFERENCES utilisateur(id),
    FOREIGN KEY (id_annulation) REFERENCES annulation(id)
);

CREATE TABLE service_supplementaire (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    description TEXT NULL,
    prix DECIMAL(10,2) NOT NULL CHECK (prix >= 0)
);

CREATE TABLE reservation_service (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_reservation INT NOT NULL,
    id_service_sup INT NOT NULL,
    quantite INT NOT NULL DEFAULT 1 CHECK (quantite > 0),
    prixUnitaire DECIMAL(10,2) NOT NULL CHECK (prixUnitaire >= 0),
    sousTotal DECIMAL(10,2)
        GENERATED ALWAYS AS (quantite * prixUnitaire) STORED,
    UNIQUE (id_reservation, id_service_sup),
    FOREIGN KEY (id_reservation)
        REFERENCES reservation(id)
        ON DELETE CASCADE,
    FOREIGN KEY (id_service_sup)
        REFERENCES service_supplementaire(id)
);

CREATE TABLE lieu_livraison (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ville VARCHAR(100) NOT NULL,
    adresse VARCHAR(255) NOT NULL
);

CREATE TABLE livraison (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_reservation INT NOT NULL UNIQUE,
    id_convoyeur INT NULL,
    id_lieu_livraison INT NOT NULL,
    dateLivraison DATETIME NOT NULL,
    statutLivraison ENUM('En_Attente','En_Cours','Livree','Annulee')
        NOT NULL DEFAULT 'En_Attente',
    FOREIGN KEY (id_reservation) REFERENCES reservation(id),
    FOREIGN KEY (id_convoyeur) REFERENCES utilisateur(id),
    FOREIGN KEY (id_lieu_livraison) REFERENCES lieu_livraison(id)
);

CREATE TABLE personal_access_tokens (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tokenable_type VARCHAR(255) NOT NULL,
    tokenable_id BIGINT UNSIGNED NOT NULL,
    name TEXT NOT NULL,
    token VARCHAR(64) NOT NULL UNIQUE,
    abilities TEXT NULL,
    last_used_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    INDEX tokenable_type_tokenable_id_index (
        tokenable_type,
        tokenable_id
    ),
    INDEX personal_access_tokens_expires_at_index (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
