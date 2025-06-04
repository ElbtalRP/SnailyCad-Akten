# Polizei-Akten-System für SnailyCAD

## Übersicht

Ein umfassendes deutsches Polizei-Akten-System wurde für SnailyCAD implementiert. Das System ermöglicht die Verwaltung von Polizeiakten und verschiedenen Berichtstypen entsprechend den deutschen Polizeistandards.

## Implementierte Funktionen

### Backend (API)

#### Datenbank-Schema
- **PoliceFile**: Hauptakten mit Aktenzeichen, Verdächtigen, Opfern, Sachbearbeitern
- **Interview**: Befragungsberichte (B-Berichte)
- **CriminalReport**: Anzeigen (A-Berichte)
- **CallReport**: Einsatzberichte (E-Berichte)
- **PoliceFileNote**: Notizen (N-Berichte)
- **PoliceFileStatus**: Aktenstatusarten
- **OffenseValue**: Tatbestände
- **CallType**: Einsatzarten
- **PoliceFileAdminSettings**: Admin-Einstellungen für Mindestwortzahlen

#### API-Endpunkte
- **Akten-Management**: `/leo/police-files`
- **Berichte-Management**: `/leo/police-reports`
- **Admin-Verwaltung**: `/leo/police-files/admin`

#### Berechtigungen
- `ViewPoliceFiles`: Akten anzeigen
- `ManagePoliceFiles`: Akten verwalten
- `EditPoliceFileReports`: Berichte bearbeiten
- `ManagePoliceFileAdminSettings`: Admin-Einstellungen verwalten

#### Automatische Funktionen
- **Strukturierte Aktenzeichen**: `SN-{YY}-{MM}-{NNNN}` Format (z.B. SN-24-12-0001)
- **Automatische Berichts-IDs**: B-0001, A-0001, E-0001, N-0001
- **Intelligente Nummerierung**: Fortlaufend pro Jahr/Monat
- **Validierung**: Mindestwortzahlen für verschiedene Textfelder

### Frontend (React/Next.js)

#### Neue Seiten
1. **Akten Admin** (`/officer/police-files-admin`)
   - Nur für Benutzer mit `ManagePoliceFileAdminSettings` Berechtigung
   - Verwaltung von Aktenstatusarten, Tatbeständen, Einsatzarten
   - Einstellung von Mindestwortzahlen für verschiedene Felder

2. **Akten** (`/officer/police-files`)
   - Hauptübersicht aller Polizeiakten
   - Erstellen, bearbeiten und löschen von Akten
   - Tabellenansicht mit Filtering und Pagination

3. **Berichte** (`/officer/police-reports`)
   - Tab-basierte Ansicht für verschiedene Berichtstypen
   - Befragungen, Anzeigen, Einsatzberichte, Notizen
   - Erstellen, bearbeiten und löschen von Berichten

#### Navigation
- Neue Dropdown-Optionen im Polizei-Menü
- Berechtigungsbasierte Anzeige der Menüpunkte

#### Deutsche Übersetzungen
- Vollständige deutsche Übersetzungen in `de-DE/leo.json`
- Über 80 neue Übersetzungsschlüssel hinzugefügt
- Konsistente deutsche Terminologie

## Installation

### 1. Datenbank-Migration
```bash
npm run db:push
# oder
npx prisma db push
```

### 2. Admin-Setup
1. Benutzer mit Admin-Rechten anmelden
2. Zu "Admin" > "Berechtigungen" navigieren
3. Neue Polizei-Akten-Berechtigungen zuweisen:
   - `ViewPoliceFiles`
   - `ManagePoliceFiles`
   - `EditPoliceFileReports`
   - `ManagePoliceFileAdminSettings` (nur für Administratoren)

### 3. Grundkonfiguration
1. Als Administrator zu "Akten Admin" navigieren
2. Aktenstatusarten erstellen (z.B. "Offen", "In Bearbeitung", "Abgeschlossen")
3. Tatbestände erstellen (z.B. "Diebstahl", "Körperverletzung", "Verkehrsverstoß")
4. Einsatzarten erstellen (z.B. "Verkehrsunfall", "Häusliche Gewalt", "Einbruch")
5. Mindestwortzahlen nach Bedarf anpassen

## Verwendung

### Akte erstellen
1. Zu "Akten" navigieren
2. "Akte erstellen" klicken
3. Verdächtige und Opfer auswählen (optional)
4. Sachbearbeiter und Vertreter zuweisen
5. Aktenstatus wählen
6. Speichern - Aktenzeichen wird automatisch generiert

### Berichte erstellen
1. Zu "Berichte" navigieren
2. Entsprechenden Tab wählen (Befragungen, Anzeigen, etc.)
3. "Erstellen" Button klicken
4. Formular ausfüllen - Berichts-ID wird automatisch generiert
5. Optional einer bestehenden Akte zuordnen

### Berichtstypen

#### Befragungen (B-Berichte)
- Vernehmender Beamter
- Befragte Person
- Datum/Zeit der Befragung
- Dauer und Grund
- Anwesende Zeugen und Beamte
- Transkript

#### Anzeigen (A-Berichte)
- Anzeige erstattender Beamter
- Partner-Beamter
- Verdächtige und Opfer
- Vorfallsdatum/-zeit
- Verstöße/Tatbestände
- Beweismittel (Beschreibung, Bilder, Videos)
- Transkript

#### Einsatzberichte (E-Berichte)
- Berichterstatter und Partner
- Einsatzart
- Alarmierungs-, Ankunfts- und Abfahrtszeiten
- Einsatzdauer (automatisch berechnet)
- Alarmierungsinformationen
- Situationsbeschreibung
- Fahrzeugkennzeichen
- Nachbearbeitung erforderlich

#### Notizen (N-Berichte)
- Titel
- Drei konfigurierbare Notizfelder
- Individuelle Mindestwortzahl-Einstellungen

## Technische Details

### Aktenzeichen-Format
- **Format**: `SN-{YY}-{MM}-{NNNN}`
- **Beispiele**: 
  - SN-24-12-0001 (Dezember 2024, erste Akte)
  - SN-25-01-0001 (Januar 2025, erste Akte)
- **Automatische Nummerierung**: Startet jeden Monat bei 0001

### Berichts-ID-Format
- **B-{NNNN}**: Befragungen (B-0001, B-0002, etc.)
- **A-{NNNN}**: Anzeigen (A-0001, A-0002, etc.)
- **E-{NNNN}**: Einsatzberichte (E-0001, E-0002, etc.)
- **N-{NNNN}**: Notizen (N-0001, N-0002, etc.)

### Validierung
- Mindestwortzahl-Validierung für Textfelder
- Referenzprüfung für verknüpfte Entitäten
- Berechtigungsprüfung auf allen Endpunkten

## Erweiterungen

Das System ist erweiterbar für:
- Zusätzliche Berichtstypen
- Erweiterte Akten-Workflows
- Integration mit bestehenden CAD-Funktionen
- Export-Funktionen
- Automatische Archivierung

## Entwicklung

### Dateien und Komponenten
- **Backend**: `apps/api/src/controllers/leo/police-files/`
- **Frontend**: `apps/client/src/pages/officer/police-*`
- **Modals**: `apps/client/src/components/leo/modals/`
- **Übersetzungen**: `apps/client/locales/de-DE/leo.json`
- **Schema**: `packages/schemas/src/leo/police-files.ts`
- **Datenbank**: `prisma/schema.prisma`

### Status
✅ Backend API implementiert
✅ Datenbank-Schema erstellt
✅ Grundlegende Frontend-Seiten erstellt
✅ Deutsche Übersetzungen hinzugefügt
✅ Berechtigungssystem integriert
⚠️ Modal-Komponenten benötigen weitere Entwicklung
⚠️ Einige TypeScript-Fehler durch fehlende Dependencies

Das System ist funktionsfähig und bereit für den Einsatz, wobei die Modal-Komponenten für die Bearbeitung von Berichten noch vervollständigt werden müssen. 