ALTER TABLE voiture
  ADD COLUMN image VARCHAR(255) NULL,
  ADD COLUMN nbPlaces INT NULL,
  ADD COLUMN carburant ENUM('Essence','Diesel','Hybride','Electrique') NULL,
  ADD COLUMN boiteVitesse ENUM('Manuelle','Automatique') NULL,
  ADD COLUMN description TEXT NULL;
