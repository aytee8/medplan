// Bibelverse nach Luther 1912 (gemeinfrei), Rechtschreibung behutsam angepasst.
export const VERSES = [
  ['Befiehl dem HERRN deine Wege und hoffe auf ihn; er wird’s wohl machen.', 'Psalm 37,5'],
  ['Der HERR ist mein Hirte; mir wird nichts mangeln.', 'Psalm 23,1'],
  ['Alle eure Sorge werfet auf ihn; denn er sorgt für euch.', '1. Petrus 5,7'],
  ['Ich vermag alles durch den, der mich mächtig macht, Christus.', 'Philipper 4,13'],
  ['Fürchte dich nicht, ich bin mit dir; weiche nicht, denn ich bin dein Gott; ich stärke dich, ich helfe dir auch.', 'Jesaja 41,10'],
  ['Kommet her zu mir alle, die ihr mühselig und beladen seid; ich will euch erquicken.', 'Matthäus 11,28'],
  ['Die auf den HERRN harren, kriegen neue Kraft, dass sie auffahren mit Flügeln wie Adler, dass sie laufen und nicht matt werden.', 'Jesaja 40,31'],
  ['Gott ist unsre Zuversicht und Stärke, eine Hilfe in den großen Nöten.', 'Psalm 46,2'],
  ['Dein Wort ist meines Fußes Leuchte und ein Licht auf meinem Wege.', 'Psalm 119,105'],
  ['Seid fröhlich in Hoffnung, geduldig in Trübsal, haltet an am Gebet.', 'Römer 12,12'],
  ['Wir wissen aber, dass denen, die Gott lieben, alle Dinge zum Besten dienen.', 'Römer 8,28'],
  ['Der Friede Gottes, welcher höher ist denn alle Vernunft, bewahre eure Herzen und Sinne in Christus Jesus.', 'Philipper 4,7'],
  ['Lobe den HERRN, meine Seele, und vergiss nicht, was er dir Gutes getan hat.', 'Psalm 103,2'],
  ['Der HERR ist mein Licht und mein Heil; vor wem sollte ich mich fürchten?', 'Psalm 27,1'],
  ['Meine Hilfe kommt vom HERRN, der Himmel und Erde gemacht hat.', 'Psalm 121,2'],
  ['Der HERR behüte dich vor allem Übel, er behüte deine Seele.', 'Psalm 121,7'],
  ['Denn Gott hat uns nicht gegeben den Geist der Furcht, sondern der Kraft und der Liebe und der Zucht.', '2. Timotheus 1,7'],
  ['Seine Barmherzigkeit hat noch kein Ende, sondern sie ist alle Morgen neu, und deine Treue ist groß.', 'Klagelieder 3,22–23'],
  ['Dies ist der Tag, den der HERR macht; lasst uns freuen und fröhlich darinnen sein.', 'Psalm 118,24'],
  ['Lass dir an meiner Gnade genügen; denn meine Kraft ist in den Schwachen mächtig.', '2. Korinther 12,9'],
  ['Sorget nichts, sondern in allen Dingen lasset eure Bitten im Gebet und Flehen mit Danksagung vor Gott kund werden.', 'Philipper 4,6'],
  ['Ich bin bei euch alle Tage bis an der Welt Ende.', 'Matthäus 28,20'],
  ['Bittet, so wird euch gegeben; suchet, so werdet ihr finden; klopfet an, so wird euch aufgetan.', 'Matthäus 7,7'],
  ['Den Frieden lasse ich euch, meinen Frieden gebe ich euch. Euer Herz erschrecke nicht und fürchte sich nicht.', 'Johannes 14,27'],
  ['Freuet euch in dem HERRN allewege! Und abermals sage ich: Freuet euch!', 'Philipper 4,4'],
  ['Harre des HERRN! Sei getrost und unverzagt und harre des HERRN!', 'Psalm 27,14'],
  ['Ich weiß wohl, was ich für Gedanken über euch habe, spricht der HERR: Gedanken des Friedens und nicht des Leides.', 'Jeremia 29,11'],
  ['Denn er hat seinen Engeln befohlen über dir, dass sie dich behüten auf allen deinen Wegen.', 'Psalm 91,11'],
  ['Er gibt dem Müden Kraft und Stärke genug dem Unvermögenden.', 'Jesaja 40,29'],
  ['Seid nicht bekümmert; denn die Freude am HERRN ist eure Stärke.', 'Nehemia 8,10'],
  ['Ich will dich nicht verlassen noch versäumen.', 'Hebräer 13,5'],
  ['Gott ist die Liebe; und wer in der Liebe bleibt, der bleibt in Gott und Gott in ihm.', '1. Johannes 4,16'],
  ['Ein fröhlich Herz macht ein fröhlich Angesicht.', 'Sprüche 15,13'],
  ['Siehe, ich habe dir geboten, dass du getrost und freudig seist. Denn der HERR, dein Gott, ist mit dir in allem, was du tun wirst.', 'Josua 1,9'],
  ['Wer unter dem Schirm des Höchsten sitzt und unter dem Schatten des Allmächtigen bleibt, der spricht zu dem HERRN: Meine Zuversicht und meine Burg.', 'Psalm 91,1–2'],
];
// Jeden Tag der nächste Vers, auf allen Handys derselbe.
export const dayNumber = day => { const [y, m, d] = day.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
export function verseOfDay(day) {
  return VERSES[dayNumber(day) % VERSES.length];
}
