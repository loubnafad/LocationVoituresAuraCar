ALTER TABLE reservation
  ADD villeLivraison VARCHAR(100) NOT NULL,
  ADD adresseLivraison VARCHAR(255) NOT NULL,
  ADD dateLivraison DATETIME NOT NULL;