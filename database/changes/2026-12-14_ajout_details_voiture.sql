ALTER TABLE voiture
  ADD COLUMN image VARCHAR(255) NULL,
  ADD COLUMN nbPlaces INT NULL,
  ADD COLUMN carburant ENUM('Essence','Diesel','Hybride','Electrique') NULL,
  ADD COLUMN boiteVitesse ENUM('Manuelle','Automatique') NULL,
  ADD COLUMN description TEXT NULL;
ALTER TABLE reservation
  ADD villeLivraison VARCHAR(100) NOT NULL,
  ADD adresseLivraison VARCHAR(255) NOT NULL,
  ADD dateLivraison DATETIME NOT NULL;