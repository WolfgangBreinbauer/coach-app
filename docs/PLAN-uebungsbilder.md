# Plan: Übungsbilder mit Pfeilen (A-20261215-07)

Ziel: Die 23 Dehnübungen zeigen statt animierter Strichfiguren ein Standbild wie auf einem Übungsblatt.

- **Stil:** gefüllte Figur mit Kontur; Starthaltung blass (30 %), Endhaltung kräftig; gebogener Pfeil (Salbeigrün) für die Bewegung; kleiner Hinweis oben rechts („je Seite“, „beide Richtungen“ …). Stuhl, Wand und Tisch als einfache Flächen.
- **Technik:** `js/figuren.js` rechnet aus den Gelenkwinkeln (Haltung A und B) die Punkte und zeichnet SVG; Pfeile als Bogen um das Gelenk, das sich bewegt. Keine Animation, keine externen Bilder.
- **Farben:** über CSS-Variablen in `.figur-rahmen`; dunkel (App) und `.hell` (Übungsblatt-Fassung, nur für das Übersichtsbild – die App selbst hat keinen Hellmodus).
- **Hände öffnen:** kein Pfeil, sondern Hinweis „Faust – auf“ (Faust blass, offene Hand kräftig).
- **Etappen:** 1. Zeichenkern + alle 23 Bilder · 2. Tests, SW-Version, Browser-Durchlauf auf 375 px, Übersichtsbild `docs/bilder/8-uebungen-alle.jpg`.
- **Unverändert:** Übungen, Auswahl-Logik, Push, Zeitplan.
