// LababoChess Eröffnungsdaten. s: Seite (w/b), t: g=Gambit o=Eröffnung, l: Linien in SAN ab Grundstellung (erste = Hauptlinie).
const OPENINGS = [
// ---------- Weiß · Gambits ----------
{id:"kg",s:"w",t:"g",e:"C33",n:"Königsgambit",d:"Weiß opfert den f-Bauern, öffnet die f-Linie und baut mit d4 ein starkes Zentrum.",l:[
"e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6 d4 d6 Nd3 Nxe4 Bxf4",
"e4 e5 f4 d5 exd5 exf4 Nf3 Nf6 Bb5+"]},
{id:"danish",s:"w",t:"g",e:"C21",n:"Dänisches Gambit",d:"Zwei Bauern für zwei Läufer, die auf f7 und g7 zielen.",l:[
"e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 Bb4+ Nc3 Nf6 Ne2",
"e4 e5 d4 exd4 c3 d5 exd5 Qxd5 cxd4 Nc6 Nf3"]},
{id:"evans",s:"w",t:"g",e:"C51",n:"Evans-Gambit",d:"b4 lenkt den Läufer ab, damit c3 und d4 mit Tempo kommen.",l:[
"e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O",
"e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6 a4 a6 Nc3"]},
{id:"scotchg",s:"w",t:"g",e:"C44",n:"Schottisches Gambit",d:"Weiß verzichtet auf das Zurückschlagen auf d4 und entwickelt schnell gegen f7.",l:[
"e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 c3 Nf6 cxd4 Bb4+ Bd2",
"e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6 e5 d5 Bb5 Ne4 Nxd4"]},
{id:"morra",s:"w",t:"g",e:"B21",n:"Smith-Morra-Gambit",d:"Ein Bauer gegen Sizilianisch für offene c- und d-Linien und schnelle Entwicklung.",l:[
"e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6 O-O Nf6 Qe2 Be7 Rd1",
"e4 c5 d4 cxd4 c3 Nf6 e5 Nd5 cxd4 d6 Nf3"]},
{id:"bdg",s:"w",t:"g",e:"D00",n:"Blackmar-Diemer-Gambit",d:"Mit f3 öffnet Weiß die f-Linie und greift den Königsflügel an.",l:[
"d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 e6 Bg5 Be7 Bd3 c5 O-O",
"d4 d5 e4 dxe4 Nc3 Nf6 f3 exf3 Nxf3 Bg4 h3 Bxf3 Qxf3 c6 Be3"]},
{id:"fried",s:"w",t:"g",e:"C57",n:"Fegatello-Angriff (Fried Liver)",d:"Springeropfer auf f7 zieht den schwarzen König in die Mitte.",l:[
"e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Nb4 a3 Nxc2+ Kd1 Nxa1 Nxd5",
"e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2"]},
{id:"goring",s:"w",t:"g",e:"C44",n:"Göring-Gambit",d:"Ein Bauer für einen Entwicklungsvorsprung und Druck auf f7.",l:[
"e4 e5 Nf3 Nc6 d4 exd4 c3 dxc3 Nxc3 Bb4 Bc4 d6 O-O Bxc3 bxc3",
"e4 e5 Nf3 Nc6 d4 exd4 c3 d5 exd5 Qxd5 cxd4"]},
{id:"viennag",s:"w",t:"g",e:"C29",n:"Wiener Gambit",d:"f4 nach Sc3: Weiß drängt den Springer e4 und spielt über die f-Linie.",l:[
"e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7 d4 O-O Bd3",
"e4 e5 Nc3 Nf6 f4 exf4 e5 Ng8 Nf3"]},
{id:"halloween",s:"w",t:"g",e:"C47",n:"Halloween-Gambit",d:"Springer gegen Zentrum: Weiß jagt die schwarzen Springer mit d4, e5 und f4.",l:[
"e4 e5 Nf3 Nc6 Nc3 Nf6 Nxe5 Nxe5 d4 Ng6 e5 Ng8 Bc4",
"e4 e5 Nf3 Nc6 Nc3 Nf6 Nxe5 Nxe5 d4 Nc6 d5 Ne5 f4 Ng6 e5 Ng8 d6"]},
{id:"icbm",s:"w",t:"g",e:"B01",n:"Interkontinentalrakete (ICBM)",d:"Nach ...h6?? schlägt Weiß auf f7, lockt den König nach g6 und gewinnt die Dame.",l:[
"e4 d5 Nf3 dxe4 Ng5 Nf6 d3 exd3 Bxd3 h6 Nxf7 Kxf7 Bg6+ Kxg6 Qxd8",
"e4 d5 Nf3 dxe4 Ng5 Bf5 Nc3 Nf6 Qe2"]},
{id:"alien",s:"w",t:"g",e:"B15",n:"Alien-Gambit",d:"Sg5 und Sxf7 gegen Caro-Kann: offener König für einen Springer.",l:[
"e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5 h6 Nxf7 Kxf7 Nf3 Bf5 Bc4+ e6 O-O",
"e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5 e6 N1f3 Be7 Bd3"]},
{id:"jerome",s:"w",t:"g",e:"C50",n:"Jerome-Gambit",d:"Zwei Figuren für den König in der Mitte: wild, objektiv schlecht, praktisch gefährlich.",l:[
"e4 e5 Nf3 Nc6 Bc4 Bc5 Bxf7+ Kxf7 Nxe5+ Nxe5 d4 Bxd4 Qxd4 d6 f4",
"e4 e5 Nf3 Nc6 Bc4 Bc5 Bxf7+ Kxf7 Nxe5+ Ke8 Qh5+ g6 Nxg6 Nf6 Qh4"]},
{id:"muzio",s:"w",t:"g",e:"C37",n:"Muzio-Gambit",d:"Weiß opfert den Springer f3 und stürmt über die f-Linie.",l:[
"e4 e5 f4 exf4 Nf3 g5 Bc4 g4 O-O gxf3 Qxf3 Qf6 e5 Qxe5 d3 Bh6 Nc3"]},
{id:"staunton",s:"w",t:"g",e:"A82",n:"Staunton-Gambit",d:"e4 gegen Holländisch: der Bauer kommt meist mit Angriff zurück.",l:[
"d4 f5 e4 fxe4 Nc3 Nf6 Bg5 Nc6 d5 Ne5 Qd4 Nf7 Bxf6 exf6 Nxe4",
"d4 f5 e4 d6 exf5 Bxf5 g4 Bg6 h4"]},
{id:"urusov",s:"w",t:"g",e:"C24",n:"Urusow-Gambit",d:"Ein Bauer im Läuferspiel für schnelle lange Rochade und Linienöffnung.",l:[
"e4 e5 Bc4 Nf6 d4 exd4 Nf3 Nxe4 Qxd4 Nf6 Bg5 Be7 Nc3 c6 O-O-O d5"]},
{id:"cochrane",s:"w",t:"g",e:"C42",n:"Cochrane-Gambit",d:"Springer für zwei Bauern gegen Russisch, der schwarze König bleibt offen.",l:[
"e4 e5 Nf3 Nf6 Nxe5 d6 Nxf7 Kxf7 Nc3 c5 Bc4+ Be6 Bxe6+ Kxe6 d4"]},
{id:"milner",s:"w",t:"g",e:"C02",n:"Milner-Barry-Gambit",d:"Im Vorstoß-Französisch gibt Weiß d4 und e5 für Entwicklung und Turm auf e1.",l:[
"e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Bd7 O-O Nxd4 Nxd4 Qxd4 Nc3 Qxe5 Re1"]},
{id:"damiano",s:"w",t:"g",e:"C40",n:"Damiano-Gambit",d:"Gegen 2...f6 schlägt Weiß sofort auf e5 und nutzt die geschwächte Diagonale e8-h5.",l:[
"e4 e5 Nf3 f6 Nxe5 fxe5 Qh5+ g6 Qxe5+ Qe7 Qxh8 Nf6 d3",
"e4 e5 Nf3 f6 Nxe5 Qe7 Nf3 Qxe4+ Be2",
"e4 e5 Nf3 f6 Nxe5 fxe5 Qh5+ Ke7 Qxe5+ Kf7 Bc4+ d5 Bxd5+ Kg6 h4 h5 Bxb7"]},
{id:"wing",s:"w",t:"g",e:"B20",n:"Flügelgambit",d:"b4 gegen Sizilianisch: Weiß lenkt den c-Bauern ab und holt sich das Zentrum.",l:[
"e4 c5 b4 cxb4 a3 d5 exd5 Qxd5 Nf3 e5 axb4 Bxb4 c3"]},

// ---------- Schwarz · Gambits ----------
{id:"nimzog",s:"b",t:"g",e:"B00",n:"Nimzowitsch-Gambit (Skandinavisch, Bogoljubow, Berlin)",d:"Nach 4.d5 Se5 steht der Springer zentral und Schwarz behält den Bauern e4 als Störenfried.",l:[
"e4 Nc6 d4 d5 Nc3 dxe4 d5 Ne5 Qd4 Ng6 Qxe4 Nf6 Qa4+ Bd7 Qb3 e5",
"e4 Nc6 d4 d5 Nc3 dxe4 d5 Ne5 Bf4 Ng6 Bg3 e5"]},
{id:"stafford",s:"b",t:"g",e:"C42",n:"Stafford-Gambit",d:"Schwarz gibt e5 für offene Linien und Fallen auf f2.",l:[
"e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 d3 Bc5 Be2 h5 O-O Ng4",
"e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 Nc3 Bc5 Be2 h5 h3 Qd4 O-O Ng4",
"e4 e5 Nf3 Nf6 Nxe5 Nc6 Nxc6 dxc6 e5 Ne4 d3 Bc5 dxe4 Bxf2+ Ke2 Bg4+"]},
{id:"englund",s:"b",t:"g",e:"A40",n:"Englund-Gambit",d:"1...e5 gegen d4 mit der berühmten Falle Dxb2 und Dc1 matt.",l:[
"d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4 Qd2 Bxc3 Qxc3 Qc1#",
"d4 e5 dxe5 Nc6 Nf3 Qe7 Qd5 f6 exf6 Nxf6"]},
{id:"budapest",s:"b",t:"g",e:"A52",n:"Budapester Gambit",d:"Schwarz holt den Bauern e5 meist zurück und hat aktive Figuren.",l:[
"d4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7 e3 Ngxe5",
"d4 Nf6 c4 e5 dxe5 Ng4 Nf3 Bc5 e3 Nc6"]},
{id:"benko",s:"b",t:"g",e:"A58",n:"Benkö-Gambit",d:"Ein Bauer für dauerhaften Druck auf der a- und b-Linie.",l:[
"d4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 Bxa6 Nc3 d6 e4 Bxf1 Kxf1 g6",
"d4 Nf6 c4 c5 d5 b5 cxb5 a6 b6 e6 Nc3"]},
{id:"albin",s:"b",t:"g",e:"D08",n:"Albins Gegengambit",d:"Der Bauer d4 klemmt Weiß ein, mit der Lasker-Falle als Bonus.",l:[
"d4 d5 c4 e5 dxe5 d4 Nf3 Nc6 g3 Bg4 Bg2 Qd7",
"d4 d5 c4 e5 dxe5 d4 e3 Bb4+ Bd2 dxe3 Bxb4 exf2+ Ke2 fxg1=N+"]},
{id:"latvian",s:"b",t:"g",e:"C40",n:"Lettisches Gambit",d:"Ein Königsgambit mit vertauschten Farben, scharf und riskant.",l:[
"e4 e5 Nf3 f5 Nxe5 Qf6 d4 d6 Nc4 fxe4 Nc3 Qg6",
"e4 e5 Nf3 f5 exf5 e4 Ne5 Nf6"]},
{id:"elephant",s:"b",t:"g",e:"C40",n:"Elefantengambit",d:"2...d5 greift sofort das Zentrum an.",l:[
"e4 e5 Nf3 d5 exd5 Bd6 d4 e4 Ne5 Nf6",
"e4 e5 Nf3 d5 Nxe5 Bd6 d4 dxe4 Bc4"]},
{id:"traxler",s:"b",t:"g",e:"C57",n:"Traxler-Gegenangriff",d:"Schwarz ignoriert Sxf7 und schlägt mit Lxf2+ zurück.",l:[
"e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Nxf7 Bxf2+ Kxf2 Nxe4+ Kg1 Qh4 g3 Nxg3 hxg3 Qxg3+",
"e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 Bc5 Bxf7+ Ke7 Bb3 Rf8 O-O d6"]},
{id:"schliemann",s:"b",t:"g",e:"C63",n:"Schliemann-Verteidigung",d:"3...f5 gegen Spanisch: Schwarz kämpft sofort um e4.",l:[
"e4 e5 Nf3 Nc6 Bb5 f5 Nc3 fxe4 Nxe4 d5 Nxe5 dxe4 Nxc6 Qg5",
"e4 e5 Nf3 Nc6 Bb5 f5 d3 fxe4 dxe4 Nf6 O-O Bc5"]},
{id:"marshall",s:"b",t:"g",e:"C89",n:"Marshall-Angriff",d:"Ein Bauer im Spanier für einen gefährlichen Königsangriff.",l:[
"e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6 d4 Bd6 Re1 Qh4 g3 Qh3"]},
{id:"froms",s:"b",t:"g",e:"A02",n:"From-Gambit",d:"1...e5 gegen Bird, mit der Mattfalle Dh4+ und Lxg3.",l:[
"f4 e5 fxe5 d6 exd6 Bxd6 Nf3 g5 d4 g4 Ne5 Bxe5 dxe5 Qxd1+ Kxd1 Nc6",
"f4 e5 fxe5 d6 exd6 Bxd6 Nc3 Qh4+ g3 Qxg3+ hxg3 Bxg3#"]},
{id:"falkbeer",s:"b",t:"g",e:"C31",n:"Falkbeer-Gegengambit",d:"Gegen das Königsgambit schlägt Schwarz mit d5 im Zentrum zurück.",l:[
"e4 e5 f4 d5 exd5 e4 d3 Nf6 dxe4 Nxe4 Nf3 Bc5 Qe2 Bf5",
"e4 e5 f4 d5 Nf3 dxe4 Nxe5 Bd6"]},
{id:"icelandic",s:"b",t:"g",e:"B01",n:"Isländisches Gambit",d:"Im Skandinavier opfert Schwarz e6 für schnelle Entwicklung.",l:[
"e4 d5 exd5 Nf6 c4 e6 dxe6 Bxe6 Nf3 Nc6 d4 Bb4+",
"e4 d5 exd5 Nf6 d4 Nxd5 c4 Nb6"]},
{id:"portuguese",s:"b",t:"g",e:"B01",n:"Portugiesisches Gambit",d:"3...Lg4: Schwarz gibt d5 für Läuferaktivität und Tempo.",l:[
"e4 d5 exd5 Nf6 d4 Bg4 f3 Bf5 Bb5+ Nbd7 c4 e6 dxe6 Bxe6 d5 Bf5"]},
{id:"fishing",s:"b",t:"g",e:"C65",n:"Angelruten-Falle (Fishing Pole)",d:"Nach h3?? öffnet Schwarz die h-Linie und setzt auf h2 matt.",l:[
"e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Ng4 h3 h5 hxg4 hxg4 Ne1 Qh4 f3 g3",
"e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Ng4 c3 Bc5 d4 exd4 cxd4 Nxd4"]},
{id:"shilling",s:"b",t:"g",e:"C50",n:"Blackburne-Shilling-Gambit",d:"3...Sd4: frisst Weiß gierig auf e5, folgt Dg5 und schnelles Matt.",l:[
"e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#",
"e4 e5 Nf3 Nc6 Bc4 Nd4 Nxd4 exd4 O-O Bc5",
"e4 e5 Nf3 Nc6 Bc4 Nd4 c3 Nxf3+ Qxf3 Qf6"]},
{id:"rousseau",s:"b",t:"g",e:"C50",n:"Rousseau-Gambit",d:"3...f5 gegen Italienisch, ein Lettisch mit Springer auf c6.",l:[
"e4 e5 Nf3 Nc6 Bc4 f5 d4 fxe4 Nxe5 d5 Bb5 Qg5",
"e4 e5 Nf3 Nc6 Bc4 f5 d3 Nf6 Nc3 fxe4 dxe4 Bc5"]},
{id:"vhs",s:"b",t:"g",e:"D32",n:"Von-Hennig-Schara-Gambit",d:"Ein Bauer im Tarrasch für schnelle Entwicklung gegen die weiße Dame.",l:[
"d4 d5 c4 e6 Nc3 c5 cxd5 cxd4 Qa4+ Bd7 Qxd4 exd5 Qxd5 Nc6 Nf3 Nf6 Qd1 Bc5"]},
{id:"frankenstein",s:"b",t:"g",e:"C27",n:"Frankenstein-Dracula-Variante",d:"Schwarz gibt den Turm a8 und fängt dafür den weißen Springer.",l:[
"e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nd6 Bb3 Nc6 Nb5 g6 Qf3 f5 Qd5 Qe7 Nxc7+ Kd8 Nxa8 b6"]},

// ---------- Weiß · Eröffnungen ----------
{id:"italian",s:"w",t:"o",e:"C54",n:"Italienisch (Giuoco Piano)",d:"Ruhiger Aufbau mit c3 und d3, später Druck auf f7 und im Zentrum.",l:[
"e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3",
"e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6 c3"]},
{id:"ruy",s:"w",t:"o",e:"C84",n:"Spanisch (Ruy López)",d:"Lb5 übt Druck auf den Verteidiger von e5 aus, langfristiges Positionsspiel.",l:[
"e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3",
"e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8"]},
{id:"scotch",s:"w",t:"o",e:"C45",n:"Schottisch",d:"Weiß öffnet sofort mit d4 und spielt gegen die geschwächte schwarze Struktur.",l:[
"e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4",
"e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4"]},
{id:"vienna",s:"w",t:"o",e:"C25",n:"Wiener Partie",d:"Sc3 und g3: flexibles Zentrum, Läufer auf der langen Diagonale.",l:[
"e4 e5 Nc3 Nf6 g3 d5 exd5 Nxd5 Bg2 Nxc3 bxc3 Bd6 Nf3 O-O O-O",
"e4 e5 Nc3 Nc6 g3 Bc5 Bg2 d6 Na4"]},
{id:"london",s:"w",t:"o",e:"D02",n:"Londoner System",d:"Lf4, e3, c3: ein solides Dreieck, gegen fast alles gleich aufgebaut.",l:[
"d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3",
"d4 Nf6 Bf4 g6 e3 Bg7 Nf3 d6 h3 O-O Be2"]},
{id:"qg",s:"w",t:"o",e:"D37",n:"Damengambit",d:"c4 fordert den Bauern d5 heraus, Weiß gewinnt Raum im Zentrum.",l:[
"d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1 c6 Bd3",
"d4 d5 c4 dxc4 e3 Nf6 Bxc4 e6 Nf3 c5 O-O",
"d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3"]},
{id:"catalan",s:"w",t:"o",e:"E06",n:"Katalanisch",d:"Damengambit mit g3: der Läufer g2 drückt auf die lange Diagonale.",l:[
"d4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2 a6 Qxc4 b5 Qc2 Bb7",
"d4 Nf6 c4 e6 g3 Bb4+ Bd2 Be7 Bg2 d5 Nf3 O-O"]},
{id:"english",s:"w",t:"o",e:"A29",n:"Englisch",d:"c4 und g3: Kontrolle über d5 vom Flügel aus.",l:[
"c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6 Nf3 Nc6 O-O Be7 d3",
"c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 Nf3 Nf6 O-O"]},
{id:"reti",s:"w",t:"o",e:"A09",n:"Réti-Eröffnung",d:"Sf3 und c4 greifen d5 von der Seite an.",l:[
"Nf3 d5 c4 d4 e3 Nc6 exd4 Nxd4 Nxd4 Qxd4 Nc3",
"Nf3 d5 c4 c6 b3 Nf6 g3 Bf5 Bg2 e6 O-O",
"Nf3 d5 c4 e6 g3 Nf6 Bg2 Be7 O-O O-O b3"]},
{id:"kia",s:"w",t:"o",e:"A07",n:"Königsindischer Angriff",d:"Sf3, g3, Lg2, d3, e4: ein Aufbau, der gegen alles funktioniert.",l:[
"Nf3 d5 g3 Nf6 Bg2 c5 O-O Nc6 d3 e5 Nbd2 Be7 e4 O-O",
"Nf3 Nf6 g3 g6 Bg2 Bg7 O-O O-O d3 d5 Nbd2"]},
{id:"bird",s:"w",t:"o",e:"A03",n:"Bird-Eröffnung",d:"f4 kontrolliert e5, der Läufer b2 zielt auf den Königsflügel.",l:[
"f4 d5 Nf3 Nf6 e3 g6 b3 Bg7 Bb2 O-O Be2 c5 O-O",
"f4 Nf6 Nf3 g6 e3 Bg7 Be2 O-O O-O d6 d3"]},
{id:"ponziani",s:"w",t:"o",e:"C44",n:"Ponziani",d:"c3 bereitet d4 vor und nimmt dem Springer c6 das Feld d4.",l:[
"e4 e5 Nf3 Nc6 c3 Nf6 d4 Nxe4 d5 Ne7 Nxe5 Ng6 Qd4 Qe7",
"e4 e5 Nf3 Nc6 c3 d5 Qa4 f6 Bb5 Ne7 exd5 Qxd5 d4"]},
{id:"fourknights",s:"w",t:"o",e:"C48",n:"Vierspringerspiel",d:"Symmetrische Entwicklung, Lb5 fesselt und baut Druck auf.",l:[
"e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 d6 Bg5",
"e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Nd4 Ba4 Bc5 Nxe5 O-O Nd3 Bb6 e5 Ne8"]},
{id:"jobava",s:"w",t:"o",e:"D00",n:"Jobava-London",d:"Sc3 und Lf4: wie London, aber mit schnellem Sb5 gegen c7.",l:[
"d4 d5 Nc3 Nf6 Bf4 e6 e3 Bd6 Bg3 O-O Nb5 Be7 Nf3",
"d4 d5 Nc3 Nf6 Bf4 c5 e4 dxe4 d5 a6 f3"]},
{id:"colle",s:"w",t:"o",e:"D05",n:"Colle-System",d:"e3, Ld3, Sbd2 und später e4: ein ruhiger Weg zum Königsangriff.",l:[
"d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 Nbd2 Bd6 O-O O-O dxc5 Bxc5 e4",
"d4 Nf6 Nf3 g6 e3 Bg7 Bd3 O-O O-O d6 c3"]},
{id:"tromp",s:"w",t:"o",e:"A45",n:"Trompowsky",d:"2.Lg5 stört Sf6 sofort und vermeidet viel Theorie.",l:[
"d4 Nf6 Bg5 Ne4 Bf4 c5 f3 Qa5+ c3 Nf6 d5",
"d4 Nf6 Bg5 e6 e4 h6 Bxf6 Qxf6 Nc3",
"d4 Nf6 Bg5 d5 Bxf6 exf6 e3"]},
{id:"alapin",s:"w",t:"o",e:"B22",n:"Alapin gegen Sizilianisch",d:"2.c3 bereitet d4 vor und umgeht die großen Sizilianer.",l:[
"e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 Bc4 Nb6 Bb5",
"e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 Bg4 Be2 e6 O-O"]},
{id:"frenchadv",s:"w",t:"o",e:"C02",n:"Vorstoß gegen Französisch",d:"e5 klemmt den schwarzen Königsflügel ein, die Kette d4-e5 wird verteidigt.",l:[
"e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2",
"e4 e6 d4 d5 e5 c5 c3 Qb6 Nf3 Bd7 a3 Bb5 b4"]},
{id:"caroadv",s:"w",t:"o",e:"B12",n:"Vorstoß gegen Caro-Kann",d:"e5 gewinnt Raum, Weiß spielt am Königsflügel.",l:[
"e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 Nd7 O-O",
"e4 c6 d4 d5 e5 c5 dxc5 e6 Be3"]},
{id:"bishops",s:"w",t:"o",e:"C24",n:"Läuferspiel",d:"2.Lc4 zielt auf f7 und hält die Wahl zwischen f4 und Sf3 offen.",l:[
"e4 e5 Bc4 Nf6 d3 c6 Nf3 d5 Bb3 Bd6 Nc3 dxe4 Ng5 O-O",
"e4 e5 Bc4 Bc5 Qh5 Qe7 Nf3 Nc6 Nc3"]},

// ---------- Schwarz · Eröffnungen ----------
{id:"caro",s:"b",t:"o",e:"B18",n:"Caro-Kann",d:"c6 und d5: solide Struktur, der helle Läufer kommt vor e6 heraus.",l:[
"e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6",
"e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5",
"e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4 Qb3 Qd7"]},
{id:"najdorf",s:"b",t:"o",e:"B90",n:"Sizilianisch Najdorf",d:"5...a6 kontrolliert b5 und hält e5 oder e6 offen.",l:[
"e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O",
"e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Be7 Qf3 Qc7",
"e4 c5 Nf3 d6 Bb5+ Bd7 Bxd7+ Qxd7 O-O Nc6"]},
{id:"dragon",s:"b",t:"o",e:"B76",n:"Sizilianisch Drache",d:"Der Läufer g7 feuert über die lange Diagonale, Schwarz greift auf der c-Linie an.",l:[
"e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 Bb3 Ne5",
"e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be2 Bg7 O-O O-O Nb3 Nc6"]},
{id:"french",s:"b",t:"o",e:"C11",n:"Französisch",d:"e6 und d5: Schwarz greift die weiße Bauernkette mit c5 und f6 an.",l:[
"e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7 f4 O-O Nf3 c5",
"e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6",
"e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6"]},
{id:"scandi",s:"b",t:"o",e:"B01",n:"Skandinavisch",d:"1...d5 erzwingt sofort die Entscheidung im Zentrum, die Dame geht nach a5.",l:[
"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6",
"e4 d5 e5 Bf5 d4 e6"]},
{id:"pirc",s:"b",t:"o",e:"B07",n:"Pirc",d:"Schwarz lässt Weiß das Zentrum und greift es später mit e5 oder c5 an.",l:[
"e4 d6 d4 Nf6 Nc3 g6 Be3 c6 Qd2 Nbd7 f3 b5",
"e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O Bd3 Na6"]},
{id:"modern",s:"b",t:"o",e:"B06",n:"Moderne Verteidigung",d:"Erst g6 und Lg7, die Springer kommen später.",l:[
"e4 g6 d4 Bg7 Nc3 d6 Be3 a6 Qd2 Nd7",
"e4 g6 d4 Bg7 c4 d6 Nc3 Nc6 Be3 e5 d5 Nce7"]},
{id:"alekhine",s:"b",t:"o",e:"B04",n:"Aljechin-Verteidigung",d:"Der Springer lockt die weißen Bauern nach vorne, Schwarz greift sie dann an.",l:[
"e4 Nf6 e5 Nd5 d4 d6 Nf3 dxe5 Nxe5 g6 Bc4 c6 O-O Bg7",
"e4 Nf6 Nc3 d5 e5 Nfd7 d4 e6",
"e4 Nf6 e5 Nd5 c4 Nb6 d4 d6 exd6 exd6 Nc3 Be7"]},
{id:"petrov",s:"b",t:"o",e:"C42",n:"Russisch (Petrow)",d:"2...Sf6 kontert sofort auf e4, sehr solide.",l:[
"e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7",
"e4 e5 Nf3 Nf6 d4 Nxe4 Bd3 d5 Nxe5 Nd7"]},
{id:"berlin",s:"b",t:"o",e:"C67",n:"Berliner Verteidigung",d:"Gegen Spanisch: schneller Damentausch und ein fast unzerstörbares Endspiel.",l:[
"e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8",
"e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Bc5 c3 O-O O-O d6"]},
{id:"twoknights",s:"b",t:"o",e:"C55",n:"Zweispringerspiel",d:"3...Sf6 statt Lc5: Schwarz greift e4 an und kennt die Antwort auf Sg5.",l:[
"e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6 c3 Na5 Bb5 a6 Ba4 b5 Bc2 c5",
"e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5"]},
{id:"philidor",s:"b",t:"o",e:"C41",n:"Philidor-Verteidigung",d:"d6 und Sbd7: e5 bleibt stehen, Schwarz steht kompakt.",l:[
"e4 e5 Nf3 d6 d4 Nf6 Nc3 Nbd7 Bc4 Be7 O-O O-O Re1 c6 a4",
"e4 e5 Nf3 d6 Bc4 Be7 d4 exd4 Nxd4 Nf6 Nc3 O-O"]},
{id:"kid",s:"b",t:"o",e:"E97",n:"Königsindisch",d:"Schwarz überlässt Weiß das Zentrum und stürmt später mit f5 am Königsflügel.",l:[
"d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7",
"d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5 d5 Nh5",
"d4 Nf6 Nf3 g6 g3 Bg7 Bg2 O-O O-O d6"]},
{id:"nimzoind",s:"b",t:"o",e:"E32",n:"Nimzo-Indisch",d:"Lb4 fesselt Sc3 und kontrolliert e4.",l:[
"d4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 b6 Bg5 Bb7",
"d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O"]},
{id:"grunfeld",s:"b",t:"o",e:"D85",n:"Grünfeld-Indisch",d:"Schwarz lässt Weiß ein großes Zentrum bauen und zerlegt es mit c5 und Lg7.",l:[
"d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Be3 Qa5",
"d4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3 dxc4 Qxc4 O-O e4 Bg4"]},
{id:"slav",s:"b",t:"o",e:"D17",n:"Slawisch",d:"c6 hält d5, der Läufer c8 kommt nach f5.",l:[
"d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O",
"d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4 Nc6 e3 Bf5"]},
{id:"qgd",s:"b",t:"o",e:"D53",n:"Abgelehntes Damengambit",d:"e6 hält d5 fest, Schwarz entwickelt sich klassisch.",l:[
"d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6",
"d4 d5 c4 e6 Nf3 Nf6 g3 Be7 Bg2 O-O O-O dxc4"]},
{id:"dutch",s:"b",t:"o",e:"A90",n:"Holländisch",d:"1...f5 kontrolliert e4, Schwarz spielt am Königsflügel.",l:[
"d4 f5 g3 Nf6 Bg2 e6 Nf3 d5 O-O Bd6 c4 c6",
"d4 f5 c4 Nf6 Nc3 e6 Nf3 Be7"]},
{id:"benoni",s:"b",t:"o",e:"A70",n:"Moderne Benoni",d:"Bauernmehrheit am Damenflügel, Läufer g7 und Turm auf e8.",l:[
"d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 Bg7 Be2 O-O O-O Re8",
"d4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 Nf3 g6 g3 Bg7 Bg2 O-O"]},
{id:"qid",s:"b",t:"o",e:"E15",n:"Damenindisch",d:"b6 und Lb7 oder La6: Kontrolle über e4 aus der Ferne.",l:[
"d4 Nf6 c4 e6 Nf3 b6 g3 Ba6 b3 Bb4+ Bd2 Be7 Bg2 c6",
"d4 Nf6 c4 e6 Nf3 b6 a3 Bb7 Nc3 d5 cxd5 Nxd5"]},
];

const ENDGAMES = [
{id:"kq",n:"Dame gegen König",f:"8/8/8/4k3/8/8/8/4K2Q w - - 0 1",g:"win",d:"Drück den König mit der Dame an den Rand, hol den eigenen König, setz matt. Achtung Patt."},
{id:"kr",n:"Turm gegen König",f:"8/8/8/4k3/8/8/8/R3K3 w - - 0 1",g:"win",d:"Schneid den König mit dem Turm ab und nutze die Opposition der Könige."},
{id:"krr",n:"Zwei Türme (Treppenmatt)",f:"8/8/4k3/8/8/8/8/R3K2R w - - 0 1",g:"win",d:"Die Türme wechseln sich ab und schieben den König Reihe für Reihe an den Rand."},
{id:"kbb",n:"Zwei Läufer",f:"8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1",g:"win",d:"Die Läufer bilden eine Mauer auf benachbarten Diagonalen, der König hilft."},
{id:"kbn",n:"Läufer und Springer",f:"8/8/8/4k3/8/8/8/2B1KN2 w - - 0 1",g:"win",d:"Das schwerste Grundmatt: der König muss in die Ecke der Läuferfarbe."},
{id:"kp6",n:"König vor dem Bauern",f:"4k3/8/4K3/4P3/8/8/8/8 w - - 0 1",g:"win",d:"König auf der 6. Reihe vor dem Bauern gewinnt immer. Nutze die Opposition."},
{id:"kpdef",n:"Bauernendspiel verteidigen",f:"4k3/8/8/4P3/4K3/8/8/8 b - - 0 1",g:"draw",d:"Halte die Opposition vor dem Bauern. Remis, wenn du richtig ziehst."},
{id:"break",n:"Bauerndurchbruch",f:"7k/ppp5/8/PPP5/8/8/8/7K w - - 0 1",g:"win",d:"Drei gegen drei: mit dem richtigen Opfer wird ein Bauer zur Dame."},
{id:"lucena",n:"Lucena-Stellung",f:"1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1",g:"win",d:"Schneid den König ab und baue die Brücke mit dem Turm auf der 4. Reihe."},
{id:"philidor",n:"Philidor-Stellung",f:"4k3/7r/8/4PK2/8/8/8/R7 b - - 0 1",g:"draw",d:"Turm auf die 6. Reihe. Erst wenn der Bauer vorrückt, geht der Turm nach hinten."},
];

if (typeof module !== "undefined") module.exports = { OPENINGS, ENDGAMES };
