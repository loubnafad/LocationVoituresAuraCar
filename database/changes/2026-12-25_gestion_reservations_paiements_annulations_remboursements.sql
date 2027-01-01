ALTER TABLE reservation
    ADD COLUMN role_traite_par ENUM('admin', 'co_admin') NULL,
    ADD COLUMN dateCreation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN dateTraitement DATETIME NULL;

ALTER TABLE paiement
    ADD COLUMN id_traite_par INT NULL,
    ADD COLUMN role_traite_par ENUM('admin', 'co_admin') NULL,
    ADD COLUMN dateTraitement DATETIME NULL,
    ADD COLUMN motifRefus VARCHAR(500) NULL,
    ADD COLUMN id_demande_par INT NULL,
    ADD COLUMN role_demande_par ENUM('client', 'visiteur') NULL,
    ADD CONSTRAINT fk_paiement_traite_par
        FOREIGN KEY (id_traite_par) REFERENCES utilisateur(id);

ALTER TABLE annulation
    ADD COLUMN id_traite_par INT NULL,
    ADD COLUMN role_traite_par ENUM('admin', 'co_admin') NULL,
    ADD COLUMN dateTraitement DATETIME NULL,
    ADD COLUMN id_demande_par INT NULL,
    ADD COLUMN role_demande_par ENUM('client', 'visiteur') NULL,
    ADD CONSTRAINT fk_annulation_traite_par
        FOREIGN KEY (id_traite_par) REFERENCES utilisateur(id);

ALTER TABLE remboursement
    ADD COLUMN statutRemboursement
        ENUM('En_Attente', 'Effectue', 'Refuse')
        NOT NULL DEFAULT 'En_Attente',
    ADD COLUMN id_traite_par INT NULL,
    ADD COLUMN role_traite_par ENUM('admin', 'co_admin') NULL,
    ADD COLUMN dateTraitement DATETIME NULL,
    ADD COLUMN motifRefus VARCHAR(500) NULL,
    ADD CONSTRAINT fk_remboursement_traite_par
        FOREIGN KEY (id_traite_par) REFERENCES utilisateur(id);