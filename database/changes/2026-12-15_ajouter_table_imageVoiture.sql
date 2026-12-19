CREATE TABLE voiture_image (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_voiture INT NOT NULL,
    chemin VARCHAR(255) NOT NULL,
    ordre INT NOT NULL DEFAULT 0,
    est_principale BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (id_voiture) REFERENCES voiture(id) ON DELETE CASCADE
);
ALTER TABLE voiture DROP COLUMN image;