"""Einheitliche Kopfzeile + Menü für Strom-Daheim. apply(html, page_key) ersetzt den vorhandenen Block."""
import re

SUN = '<svg class="th-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>'
MOON = '<svg class="th-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'
BURGER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
BOLT = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M35 10 19 36h11l-3 18 18-27H34z"/></svg>'
SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>'
PRINT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/></svg>'

NAV = [('/', 'Balkonkraftwerk', 'index'), ('/anleitung-balkonkraftwerk.html', 'Montage', 'anleitung-balkonkraftwerk'),
       ('/e-auto.html', 'E-Auto', 'e-auto'), ('/anleitung-wallbox.html', 'Wallbox', 'anleitung-wallbox'),
       ('/powerstation.html', 'Notstrom', 'powerstation')]
GRID = [('/#rechner-sektion', '☀️', 'Lohnt sich ein Balkonkraftwerk?', 'Rechner mit deinen Zahlen', None),
        ('/balkonkraftwerk-planer.html', '🧭', 'Balkonkraftwerk-Planer', 'Ertrag für deinen Balkon, mit Postleitzahl', 'balkonkraftwerk-planer'),
        ('/was-lohnt-sich.html', '🧭', 'Was lohnt sich bei dir?', 'Dein Plan in 5 Fragen', 'was-lohnt-sich'),
        ('/solar-atlas.html', '🗺️', 'Solar-Atlas', 'Solarertrag in 95 Regionen, mit Karte', 'solar-atlas'),
        ('/anleitung-balkonkraftwerk.html', '🔧', 'Balkonkraftwerk montieren', '8 Schritte und Einkaufsliste', 'anleitung-balkonkraftwerk'),
        ('/balkonkraftwerk-speicher.html', '🔋', 'Balkonkraftwerk mit Speicher', 'Lohnt sich der Akku?', 'balkonkraftwerk-speicher'),
        ('/balkonkraftwerk-foerderung.html', '💶', 'Balkonkraftwerk-Förderung', 'Stand in allen 16 Bundesländern', 'balkonkraftwerk-foerderung'),
        ('/#vergleich', '⚖️', 'Welches Set kaufen?', '4 geprüfte Komplettsets', None),
        ('/#speicher', '🔋', 'Lohnt sich ein Speicher?', 'Zwei Rechenbeispiele', None),
        ('/e-auto.html', '🚗', 'Was kostet mein E-Auto?', 'Ladekosten-Rechner', 'e-auto'),
        ('/anleitung-wallbox.html', '🔌', 'Wallbox installieren', 'Schritte, Kosten, Förderung', 'anleitung-wallbox'),
        ('/ebike.html', '🚲', 'E-Bike-Ratgeber', 'Typen, Akku, Kosten-Rechner', 'ebike'),
        ('/powerstation.html', '🔦', 'Powerstation und Notstrom', 'Größen-Rechner und Vorsorge-Liste', 'powerstation'),
        ('/stromfresser.html', '💡', 'Stromfresser finden', 'Verbrauch vergleichen, Geräte-Rechner', 'stromfresser'),
        ('/stromtarif.html', '💶', 'Stromtarif wechseln', 'Wechsel-Rechner, dynamischer Tarif', 'stromtarif'),
        ('/strompreis-heute.html', '📈', 'Strompreis heute', 'Börsenpreis je Stunde, günstigste Zeit', 'strompreis-heute'),
        ('/stromkosten.html', '🧾', 'Stromkosten je Gerät', 'Rechner und Richtwerte für 42 Geräte', 'stromkosten'),
        ('/strompreis-morgen.html', '📅', 'Strompreis morgen', 'Börsenpreis je Stunde für den nächsten Tag', 'strompreis-morgen'),
        ('/strompreis-ampel.html', '🚦', 'Strompreis-Ampel', 'Gerade günstig oder teuer?', 'strompreis-ampel'),
        ('/strompreis-archiv.html', '🗂️', 'Strompreis-Archiv', 'Börsenpreise Monat für Monat', 'strompreis-archiv'),
        ('/waermepumpe.html', '♨️', 'Wärmepumpe', 'Kosten, Förderung, Altbau', 'waermepumpe'),
        ('/solar-laden.html', '🌞', 'E-Auto mit Solarstrom laden', 'Überschussladen und Rechner', 'solar-laden'),
        ('/e-auto-winter.html', '❄️', 'E-Auto im Winter', 'Reichweite, Mehrkosten-Rechner, Tipps', 'e-auto-winter'),
        ('/pv-anlage.html', '🏠', 'Solaranlage aufs Dach', 'Kosten, Ertrag, EEG-Reform', 'pv-anlage'),
        ('/solar-rechner.html', '🧮', 'Solar-Rechner fürs Dach', 'Ertrag, Speicher, E-Auto, Wärmepumpe', 'solar-rechner'),
        ('/energielabel.html', '🏷️', 'Energielabel und sparsame Geräte', 'Label lesen, Tausch-Rechner', 'energielabel'),
        ('/smart-meter.html', '📟', 'Smart Meter', 'Pflicht, Kosten, Nutzen', 'smart-meter'),
        ('/klimageraet.html', '❄️', 'Klimagerät', 'Mobil oder Split, Stromkosten', 'klimageraet'),
        ('/heizluefter.html', '🔥', 'Heizlüfter und Elektroheizung', 'Stromkosten, Sicherheit', 'heizluefter'),
        ('/lueften.html', '🪟', 'Richtig lüften, Schimmel vermeiden', 'Wand-Check, Luftfeuchte', 'lueften'),
        ('/weihnachtsbeleuchtung.html', '🎄', 'Weihnachtsbeleuchtung', 'Stromkosten, LED, Sicherheit', 'weihnachtsbeleuchtung'),
        ('/kochen.html', '🍳', 'Kochen mit wenig Strom', 'Deckel, Wasserkocher, Induktion', 'kochen'),
        ('/kuehlschrank.html', '🧊', 'Kühlschrank richtig einstellen', '7 Grad, Abtauen, Dichtung', 'kuehlschrank'),
        ('/waesche-trocknen.html', '🧺', 'Wäsche trocknen im Winter', 'Trockner-Kosten, ohne Schimmel', 'waesche-trocknen'),
        ('/backen.html', '🍪', 'Plätzchen backen mit wenig Strom', 'Backofen-Rechner, Umluft, Restwärme', 'backen'),
        ('/spuelmaschine.html', '🍽️', 'Spülmaschine oder Handwäsche', 'Eco-Programm, Kosten-Rechner', 'spuelmaschine'),
        ('/waschmaschine.html', '🫧', 'Waschmaschine sparsam nutzen', '40 statt 60 Grad, Spar-Rechner', 'waschmaschine'),
        ('/durchlauferhitzer.html', '🚿', 'Durchlauferhitzer', 'Duschkosten-Rechner, Sparkopf', 'durchlauferhitzer'),
        ('/untertischboiler.html', '🚰', 'Untertischboiler', 'Kosten-Rechner, Armatur, Alternativen', 'untertischboiler'),
        ('/sauna.html', '🧖', 'Sauna zuhause', 'Kosten-Rechner, Infrarot, Starkstrom', 'sauna'),
        ('/zaehlerstand.html', '🔢', 'Zählerstand ablesen', 'Kennzahlen, Abschlag-Rechner', 'zaehlerstand'),
        ('/led-lampen.html', '💡', 'LED-Lampen', 'Lumen statt Watt, Spar-Rechner', 'led-lampen'),
        ('/luftentfeuchter.html', '💧', 'Luftentfeuchter', 'Stromkosten, Bauart, Größe', 'luftentfeuchter'),
        ('/infrarotheizung.html', '🟥', 'Infrarotheizung', 'Stromkosten, Leistung, Gesetz', 'infrarotheizung'),
        ('/heizungspumpe.html', '⚙️', 'Heizungspumpe tauschen', 'Stromkosten, Spar-Rechner, Förderung', 'heizungspumpe'),
        ('/heizdecke.html', '🛋️', 'Heizdecke', 'Stromkosten, Rechner, Sicherheit', 'heizdecke'),
        ('/nachtspeicher.html', '🧱', 'Nachtspeicherheizung', 'Kosten-Rechner, Tarif, Tausch', 'nachtspeicher'),
        ('/smarthome.html', '🏠', 'Smarthome für Einsteiger', 'Systeme, Geräte, Modelle', 'smarthome'),
        ('/multimedia.html', '📺', 'Multimedia zu Hause', 'Fernseher, Soundbar, Streaming', 'multimedia'),
        ('/pc-stromverbrauch.html', '💻', 'PC und Laptop', 'Stromkosten-Rechner, Spartipps', 'pc-stromverbrauch'),
        ('/kaffeemaschine.html', '☕', 'Kaffeemaschine', 'Stromkosten-Rechner, Warmhalten', 'kaffeemaschine'),
        ('/altgeraete-entsorgen.html', '♻️', 'Elektroschrott entsorgen', 'Rücknahme, Checkliste, Zweitgerät-Rechner', 'altgeraete-entsorgen'),
        ('/heissluftfritteuse.html', '🍟', 'Heißluftfritteuse', 'Airfryer oder Backofen, Spar-Rechner', 'heissluftfritteuse'),
        ('/gefriertruhe.html', '🧊', 'Gefriertruhe in der Garage', 'Winter, Klimaklasse, Tausch-Rechner', 'gefriertruhe'),
        ('/badheizkoerper.html', '🛁', 'Elektrischer Badheizkörper', 'Kosten-Rechner, Watt, Schutzbereiche', 'badheizkoerper'),
        ('/warmwasser-waermepumpe.html', '🚿', 'Warmwasser-Wärmepumpe', 'Kosten-Rechner, Boiler-Vergleich, Förderung', 'warmwasser-waermepumpe'),
        ('/elektrische-fussbodenheizung.html', '♨️', 'Elektrische Fußbodenheizung', 'Kosten-Rechner, Matte oder Folie, Einbau', 'elektrische-fussbodenheizung'),
        ('/strom-ummelden.html', '📦', 'Strom ummelden beim Umzug', 'Fristen-Planer, Checkliste, Kündigung', 'strom-ummelden'),
        ('/stromrechnung.html', '🧾', 'Stromrechnung prüfen', 'Nachrechnen, Fristen, Widerspruch', 'stromrechnung'),
        ('/strompreise-2027.html', '📆', 'Strompreise 2027', 'Erhöhung zum 1. Januar, Fristen, Rechner', 'strompreise-2027'),
        ('/stromsteuer-2027.html', '🧾', 'Stromsteuer 2027', 'Senkung auf 0,1 Cent, Ersparnis-Rechner', 'stromsteuer-2027'),
        ('/lexikon.html', '📖', 'Lexikon', 'Strom-Begriffe einfach erklärt', 'lexikon'),
        ('/weihnachten-strom.html', '🎁', 'Stromkosten an Weihnachten', 'Feiertags-Rechner, Spartipps', 'weihnachten-strom'),
        ('/#ratgeber', '📋', 'Anmelden, Mieten, Tarif', 'Kurz erklärt', None)]
CUR = ' aria-current="page"'


# Menü (seit 16.11.2026): oben der Einstieg und die Rechner als Karten, darunter die Ratgeber nach Thema als kurze Listen.
# Neue Ratgeber wie bisher in GRID eintragen; das Thema kommt aus der Kachel auf der Startseite (data-k) bzw. aus EXTRA in fusszeile.py.
# Erzeugte Seiten (Lexikon-Begriffe, Regionen, Gerätekosten, Länder, Monate) gehören NICHT ins Menü, nur ihre Sammelseite.
TOOLS = ['/strompreis-heute.html', '/balkonkraftwerk-planer.html', '/solar-rechner.html', '/solar-atlas.html', '/stromkosten.html', '/e-auto.html']
NACH = ['/lexikon.html', '/strompreis-archiv.html']
START = '/was-lohnt-sich.html'


def block(page):
    import fusszeile
    g = fusszeile.galerie(); kat = {h: k for h, (k, _) in g.items()}; kat.update(fusszeile.EXTRA)
    by = {h: (t, sub, k) for h, i, t, sub, k in GRID}
    links = ''.join('<a href="%s"%s>%s</a>' % (h, CUR if k == page else '', t) for h, t, k in NAV)
    cur = lambda h: CUR if by.get(h, ('', '', 0))[2] == page else ''
    karte = lambda h: '<a href="%s"%s><span><b>%s</b><small>%s</small></span></a>' % (h, cur(h), by[h][0], by[h][1])
    start = ('<a class="sh-go" href="%s"%s><span><b>%s</b><small>Fünf Fragen, dann dein Plan mit den passenden Rechnern</small></span><i aria-hidden="true">→</i></a>' % (START, cur(START), by[START][0])) if START in by else ''
    tools = ''.join(karte(h) for h in TOOLS if h in by)
    fest = set(TOOLS) | set(NACH) | {START}
    cols = ''
    for k, lab in fusszeile.SPALTEN:
        hs = [h for h, i, t, sub, key in GRID if '#' not in h and h not in fest and kat.get(h) == k]
        if hs:
            cols += '<details class="sh-d"%s><summary>%s</summary><div>%s</div></details>' % (
                ' open' if any(by[h][2] == page for h in hs) else '', lab, ''.join('<a href="%s"%s>%s</a>' % (h, cur(h), by[h][0]) for h in hs))
    rest = [h for h, i, t, sub, key in GRID if '#' not in h and h not in fest and h not in kat]
    nach = ''.join('<a href="%s"%s>%s</a>' % (h, cur(h), by[h][0]) for h in NACH + rest if h in by) + '<a href="/einbetten.html">Rechner einbetten</a>'
    return ('<a class="skip" href="#main">Zum Inhalt springen</a>\n'
            '<header class="sh" id="sh"><div class="sh-in"><a class="sh-logo" href="/">' + BOLT + '<span>Strom-Daheim</span></a>'
            '<nav class="sh-links" aria-label="Hauptmenü">' + links + '</nav>'
            '<button class="sh-ic" id="th" type="button" aria-label="Hell oder dunkel umschalten">' + SUN + MOON + '</button>'
            '<button class="sh-ic sh-mb" id="sh-mb" type="button" aria-expanded="false" aria-controls="sh-sheet">' + BURGER + '<span>Menü</span></button></div></header>\n'
            '<div class="sh-sheet" id="sh-sheet" hidden role="dialog" aria-modal="true" aria-label="Menü"><div class="sh-sheet-in">'
            '<div class="sh-top"><b>Strom-Daheim</b><button class="sh-ic" id="sh-close" type="button" aria-label="Menü schließen">' + CLOSE + '</button></div>'
            + start +
            '<p class="sh-h">Rechner</p><nav class="sh-grid" aria-label="Rechner">' + tools + '</nav>'
            '<p class="sh-h">Ratgeber</p><nav class="sh-cols" aria-label="Ratgeber nach Thema">' + cols + '</nav>'
            '<p class="sh-h">Nachschlagen</p><nav class="sh-more" aria-label="Nachschlagen">' + nach + '</nav>'
            '<div id="sh-toc-wrap" hidden><p class="sh-h">Auf dieser Seite</p><nav class="sh-toc" id="sh-toc" aria-label="Auf dieser Seite"></nav></div>'
            '<p class="sh-foot"><a href="/so-arbeiten-wir.html">So arbeiten wir</a> · <a href="/impressum.html">Impressum</a> · <a href="/datenschutz.html">Datenschutz</a></p>'
            '</div></div>\n')


PAT = re.compile(r'<a class="skip" href="#main">Zum Inhalt springen</a>\n<header class="sh"[\s\S]*?<p class="sh-foot">[\s\S]*?</p></div></div>\n')


def apply(html, page):
    m = PAT.search(html)
    assert m, 'Kopfzeilen-Block nicht gefunden'
    return html[:m.start()] + block(page) + html[m.end():]
