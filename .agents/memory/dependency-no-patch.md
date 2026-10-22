---
name: Dépendances sans correctif
description: Pourquoi conserver le remplacement de braces jusqu’à un correctif amont vérifié.
---

Ne pas rétablir automatiquement le paquet `braces` amont lorsqu’on simplifie
les overrides de sécurité. Réévaluer le remplacement seulement lorsqu’un vrai
correctif amont est disponible.

**Why:** L’actualisation des dépendances parentes ne suffisait pas : la dernière
version amont restait vulnérable à l’épuisement de pile. Le choix a été de
conserver la compatibilité avec les outils de glob via un fork épinglé dont les
changements ont été comparés au code amont, plutôt que de masquer l’avis sous
prétexte que les motifs actuels sont contrôlés par les développeurs.

**How to apply:** Lors des futures mises à jour, vérifier les protections des
entrées texte et des AST, et conserver les tests de profondeur et de
compatibilité. Voir `docs/dependency-security.md` pour le contexte de sécurité.
