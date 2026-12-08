# DESIGN SYSTEM — EPFA GUYANE

**Version 1.1 · Octobre 2026 · Référence institutionnelle 2018**  
**Mode : reproduction fidèle de la charte, avec extension numérique explicitement proposée**  
**Périmètre : site institutionnel, applications métiers, SaaS internes, rapports et présentations**

![Bannière officielle : paysage forestier et fleuve en Guyane](Guyane%20fleuve%20hight.jpg)

> **Statuts de provenance** : **[C] Confirmé** = inscrit dans la charte 2018 ou asset fourni ; **[E] Estimé** = lecture visuelle / approximation ; **[P] Proposé** = règle numérique nouvelle, non officielle. Toute valeur [P] doit être validée avant déploiement institutionnel.

## 1. Synthèse du Design System

Le Design System EPFA Guyane traduit une identité **institutionnelle, territoriale, contemporaine et structurée**. Sa signature graphique repose sur un gris foncé dominant, sept couleurs liées aux secteurs d'intervention, des piliers diagonaux multicolores et une photographie du territoire. La documentation respecte les formes officielles du logo et réserve les ajouts modernes aux éléments non couverts par la charte.

| Axe | Spécification | Provenance |
|---|---|---|
| Nom | EPFA Guyane — Design System | [P] |
| Source | Charte graphique EPFA Guyane, 2018, 25 diapositives | [C] |
| Identité textuelle | « E.p.f.a. Guyane », « Territoires d’avenirs » selon variante du logo | [C] |
| Couleur dominante | Gris foncé `#2B2A29` | [C] |
| Signature | Sept piliers et leurs compositions officielles | [C] |
| Style produit | Surfaces claires, composants sobres, données prioritaires | [P] |
| Typographies | Bebas Neue, DIN, Avenir, Lora | [C] |
| Accessibilité | Objectif WCAG 2.2 AA, sans certification présumée | [P] |

## 2. Inventaire et analyse des références

| Source | Rôle et contenu | Fiabilité / limites | Statut |
|---|---|---|---|
| `EPFA_Charte-graphique_02.pptx` | Logotype p. 5–11 ; typographies p. 13–14 ; couleurs p. 16 ; piliers p. 18–19 ; applications p. 21–25 | Texte normatif de 2018 ; ne spécifie pas l'UI web | [C] |
| `Guyane fleuve hight.jpg` | Photographie paysage du fleuve en forêt ; couverture / bannière | Asset original fourni ; recadrages à valider selon support | [C] |
| `Icono 1.png`, `Icono 1medium.png`, `Icono 1small.png` | Composition ascendante des sept piliers | Une famille de variantes de résolution, préserver proportions et transparence | [C] |
| `Icono 2.png`, `Icono 2medium.png`, `Icono 2small.png` | Sept piliers parallèles, composition allongée | Même réserve | [C] |
| `logo rond HD.png` | Signature circulaire à fond blanc | Adaptée aux supports photographiques ; conserver cercle et zone blanche | [C] |
| `1 - Logo small_2.png` | Logo compact sur fond clair | Résolution limitée : éviter agrandissement important | [C] |
| `EPFA_logo complet_ss fond small.png` | Logo complet transparent allongé | Vérifier contraste selon le fond | [C] |
| `logo allongé 1.png`, `logo allongé 2.png` | Deux déclinaisons horizontales | Réserver un asset à une implantation validée ; ne pas recomposer | [C] |

**Arbitrages.** Le document de 2018 demeure la source normative des usages ; les PNG fournis sont les sources à utiliser pour le graphisme, sans remplacer le logotype par un assemblage CSS. Les valeurs HEX publiées dans la charte sont retenues pour le web : des décalages existent entre certaines mentions RVB et leur HEX. La charte décrit aussi des tailles minimales du logo parfois divergentes entre légendes et schémas ; ne pas inventer une règle en pixels dite officielle.

### Planche des assets

![Logo rond sur cercle blanc](logo%20rond%20HD.png)

![Piliers ascendants, asset Icono 1](Icono%201small.png)

![Piliers parallèles, asset Icono 2](Icono%202small.png)

![Logo horizontal complet](EPFA_logo%20complet_ss%20fond%20small.png)

## 3. Principes de conception

1. **Rigueur institutionnelle [C/P]** : hiérarchie nette, espacement systématique, écriture concise, décor contrôlé.
2. **Identité territoriale [C]** : la photographie, les piliers et la palette sectorielle sont les signes de marque majeurs.
3. **Sémantique stable [P]** : une couleur sectorielle identifie un domaine, non un état de succès ou d'erreur.
4. **Lisibilité opérationnelle [P]** : privilégier unités, alignements numériques, labels explicites et états de données.
5. **Réutilisation [P]** : les propriétés passent par les design tokens et la bibliothèque de composants.

**Obligatoire [C]** : préserver géométrie et nombre des piliers, formats de logo, proportions et marges de protection définies pour l'imprimé. **Interdit [C]** : logo sans piliers, logo directement sur photographie, pilier unique, modification du sens des piliers, altération des espacements internes. **Déconseillé [P]** : multiplier les grands aplats sectoriels, saturer un tableau de bord de motifs colorés, utiliser toutes les couleurs comme CTA interchangeables.

## 4. Fondations visuelles

### 4.1 Palette institutionnelle — valeurs HEX de la charte [C]

| Token primitif | Couleur | HEX | Domaine / rôle |
|---|---|---|---|
| `brand.gray.900` | Gris foncé | `#2B2A29` | Couleur principale |
| `brand.green` | Vert | `#516C58` | Aménagement urbain |
| `brand.lime` | Vert pomme | `#DDDE4B` | Développement durable |
| `brand.sun` | Orange soleil | `#FBBB33` | Agricole |
| `brand.orange` | Orange | `#EF7F46` | Développement économique |
| `brand.coral` | Rouge corail | `#E94F44` | Action foncière |
| `brand.lavender` | Violet lavande | `#8870AC` | Habitat |
| `brand.blue` | Bleu | `#809ACF` | Institutionnel |
| `brand.sky` | Bleu clair | `#8FC7E9` | Accompagnement |
| `brand.yellow` | Jaune | `#FDDE66` | Accompagnement |
| `brand.gray.100` | Gris clair | `#F0F1EB` | Accompagnement |

### 4.2 Couleurs UI ajoutées [P]

| Token sémantique | HEX / référence | Usage |
|---|---|---|
| `color.text.primary` | `#2B2A29` | Texte général |
| `color.text.secondary` | `#575A55` | Métadonnées |
| `color.surface.default` | `#FFFFFF` | Fond de carte |
| `color.surface.subtle` | `#F0F1EB` | Zone secondaire |
| `color.border.default` | `#D8DAD4` | Traits et champs |
| `color.action.primary` | `#2B2A29` | CTA principal |
| `color.feedback.success` | `#276749` | Validation |
| `color.feedback.warning` | `#925500` | Vigilance |
| `color.feedback.error` | `#B42318` | Erreur |
| `color.feedback.info` | `#245A81` | Information et focus |

Les couleurs sectorielles restent associées à leurs secteurs. Les couleurs feedback proposées doivent être testées avec chaque combinaison texte/fond avant publication. Un état n'est jamais transmis par la couleur seule.

### 4.3 Typographies

| Famille | Application issue de la charte | Notes |
|---|---|---|
| Bebas Neue Regular | Grands titres, uniquement en capitales | [C], police libre selon charte |
| DIN Medium / Bold | Introductions, titres secondaires, informations importantes | [C], licence nécessaire |
| Avenir LT Light / Book / Heavy | Corps de texte courant | [C], licence nécessaire |
| Lora Italic | Citations et exergues | [C], libre selon charte |

**Échelle pour écrans [P]** : Display 64/68 px, H1 48/52, H2 36/42 (Bebas Neue) ; H3 26/34 et H4 20/28 (DIN Bold) ; corps 16/24, grand corps 18/28, petit corps 14/21, légende 12/18 (Avenir) ; label 14/20 (DIN Bold). Les chiffres expriment `taille/hauteur-de-ligne`. Sur mobile : Display 44, H1 36, H2 30 px, corps 16 px. Lettre normale par défaut ; `letter-spacing: .02em` réservé aux micro-libellés.

**Licences** : ne pas distribuer les fontes propriétaires dans un livrable public ; installer les fontes DIN et Avenir seulement si la licence correspondante est détenue. Fallback UI possible en Arial, mais jamais dans le logotype.

### 4.4 Spacing, dimensions, grilles [P]

| Échelle | Valeurs |
|---|---|
| Espacements | 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80 px |
| Grille mobile `<640px` | 4 colonnes ; marge 16 px ; gouttière 16 px |
| Grille tablette `640–1023px` | 8 colonnes ; marge 24 px ; gouttière 20 px |
| Grille desktop `>=1024px` | 12 colonnes ; marge 40 px ; gouttière 24 px |
| Conteneur éditorial | largeur maximale 1280 px |
| Header | 60 px mobile ; 64 px tablette ; 72 px desktop |
| Navigation latérale | 256 px ouverte ; 72 px compacte ; drawer mobile |
| Champs / boutons | 44 px standard ; 36 px compact ; 48 px grand |
| Bordures / rayons | 1 px ; rayons 4 / 8 / 12 / 16 px |
| Ombres | `0 1px 3px rgb(43 42 41 / 8%)` ou `0 4px 12px rgb(43 42 41 / 10%)` |
| Mouvement | 150–200 ms, désactivable avec `prefers-reduced-motion` |

### 4.5 Photographies, icônes et piliers

- **Bannière [C/P]** : utiliser `Guyane fleuve hight.jpg`. Préférer un recadrage horizontal conservant à la fois la ligne d'horizon et le méandre du fleuve ; ne pas placer de texte sombre directement sur les zones photographiques irrégulières. Pour une couverture documentaire, placer le texte sur un aplat séparé ou utiliser un traitement contrôlé.
- **Piliers [C]** : les assets `Icono 1` et `Icono 2` préservent les deux compositions autorisées ; utiliser le fichier PNG transparent comme un tout, jamais sept lignes CSS recréées. Pour un petit écran, réduire ou masquer le motif plutôt que couper arbitrairement des piliers.
- **Logo sur photographie [C]** : employer le logo dans un cercle blanc (`logo rond HD.png`), conformément à la charte ; ne pas superposer directement un logo transparent au paysage.
- **Logo sur fond blanc [C]** : versions complètes / horizontales adaptées selon proportions et contexte. Ne pas étirer ni recolorer.
- **Icones fonctionnelles [P]** : set linéaire homogène, trait 1.75–2 px, tailles 16, 20 et 24 px, avec label lorsque le sens n'est pas immédiatement évident. Ces icônes de navigation ne remplacent pas les piliers officiels.

## 5. Design Tokens

### 5.1 Conventions [P]

Niveaux : `primitive.*` = valeurs brutes immuables ; `semantic.*` = usages de l'interface ; `component.*` = propriétés d'un composant. Un token de composant doit référencer un sémantique, sauf exception documentée. Ne pas coder les couleurs sectorielles directement dans chaque composant.

### 5.2 JSON de référence

```json
{
  "meta": {"name": "EPFA Guyane", "version": "1.1.0", "brandSource": "2018"},
  "primitive": {
    "color": {
      "brand": {"gray900":"#2B2A29","green":"#516C58","lime":"#DDDE4B","sun":"#FBBB33","orange":"#EF7F46","coral":"#E94F44","lavender":"#8870AC","blue":"#809ACF","sky":"#8FC7E9","yellow":"#FDDE66","gray100":"#F0F1EB"},
      "neutral": {"white":"#FFFFFF","border":"#D8DAD4","muted":"#575A55"},
      "feedback": {"success":"#276749","warning":"#925500","error":"#B42318","info":"#245A81"}
    },
    "space": {"1":"4px","2":"8px","3":"12px","4":"16px","5":"20px","6":"24px","8":"32px","10":"40px","12":"48px","16":"64px","20":"80px"},
    "radius": {"sm":"4px","md":"8px","lg":"12px","xl":"16px","full":"9999px"},
    "font": {"display":"Bebas Neue","heading":"DIN","body":"Avenir","quote":"Lora"}
  },
  "semantic": {
    "color": {"textPrimary":"{primitive.color.brand.gray900}","textSecondary":"{primitive.color.neutral.muted}","surface":"{primitive.color.neutral.white}","surfaceSubtle":"{primitive.color.brand.gray100}","border":"{primitive.color.neutral.border}","actionPrimary":"{primitive.color.brand.gray900}","focus":"{primitive.color.feedback.info}"},
    "sector": {"urban":"{primitive.color.brand.green}","sustainable":"{primitive.color.brand.lime}","agriculture":"{primitive.color.brand.sun}","economy":"{primitive.color.brand.orange}","land":"{primitive.color.brand.coral}","housing":"{primitive.color.brand.lavender}","institutional":"{primitive.color.brand.blue}"}
  },
  "component": {
    "button": {"primaryBg":"{semantic.color.actionPrimary}","primaryFg":"{primitive.color.neutral.white}","height":"44px","radius":"{primitive.radius.md}"},
    "input": {"height":"44px","border":"{semantic.color.border}","radius":"{primitive.radius.md}"},
    "card": {"background":"{semantic.color.surface}","padding":"{primitive.space.6}","radius":"{primitive.radius.lg}"}
  }
}
```

Les références `{primitive...}` sont des expressions à résoudre pendant le build ; elles ne sont pas du CSS natif. Les tokens typographiques chiffrés et les valeurs feedback sont proposés pour le produit numérique, non extraits de la charte.

### 5.3 Variables CSS principales

```css
:root {
  --epfa-gray-900:#2B2A29; --epfa-green:#516C58; --epfa-lime:#DDDE4B;
  --epfa-sun:#FBBB33; --epfa-orange:#EF7F46; --epfa-coral:#E94F44;
  --epfa-lavender:#8870AC; --epfa-blue:#809ACF;
  --epfa-sky:#8FC7E9; --epfa-yellow:#FDDE66; --epfa-gray-100:#F0F1EB;
  --color-text:#2B2A29; --color-muted:#575A55;
  --color-surface:#FFFFFF; --color-subtle:#F0F1EB;
  --color-border:#D8DAD4; --color-primary:#2B2A29;
  --color-success:#276749; --color-warning:#925500;
  --color-error:#B42318; --color-focus:#245A81;
  --font-display:"Bebas Neue",Impact,sans-serif;
  --font-heading:"DIN",Arial,sans-serif;
  --font-body:"Avenir",Arial,sans-serif;
  --font-quote:"Lora",Georgia,serif;
  --space-1:4px; --space-2:8px; --space-3:12px;
  --space-4:16px; --space-6:24px; --space-8:32px;
  --radius-sm:4px; --radius-md:8px; --radius-lg:12px;
  --button-height:44px; --input-height:44px;
}
```

## 6. Bibliothèque de composants

Tous les composants ci-dessous sont **[P]** ; seule leur identité visuelle résulte des fondations **[C]**. Les états comprennent : default, hover, focus-visible, active/selected si nécessaire, disabled, loading ou error selon le composant.

| Composant | Anatomie / variantes | Règle d'usage et accessibilité |
|---|---|---|
| Button | Label, icône facultative ; Primary / Secondary / Ghost / Destructive ; h 36/44/48 px | 1 CTA majeur par zone ; focus visible ; état busy explicite ; disabled natif |
| Link / IconButton | Texte ou pictogramme 20 px ; zone 44 px | Texte distinguable, accessible name obligatoire pour icône seule |
| Input / Textarea | Label, aide, contrôle, message erreur ; h 44 px pour Input | Ne jamais substituer placeholder au label ; erreur décrite textuellement |
| Select / Combobox | Label, valeur, chevron, liste ; single / multiple | Navigation fléchée ; focus, options nommées ; ouverture cohérente |
| Checkbox / Radio | Zone tactile 44 px ; visuel 20 px | Label cliquable ; états checked, indeterminate si pertinent |
| Tabs / Breadcrumb | Liste structurée ; onglet souligné / segmenté | `tablist` et focus clavier si vrai système d'onglets ; breadcrumb en nav |
| Badge / Alert | Label + rôle ; neutral / sector / status et info/success/warning/error | Couleur jamais exclusive ; live region pour message dynamique justifié |
| Card / KPI Card | Entête, contenu, métrique, unité, actions | Valeur dominante, unité apparente, clic global uniquement si tout est actionnable |
| DataTable | En-tête, lignes, tri, filtres, pagination, état vide | `th` et colonnes numériques à droite ; tri annoncé ; overflow contrôlé |
| ProgressBar | Label, barre, valeur chiffrée | `progressbar` et `aria-valuenow` ; couleur non suffisante |
| Modal / Drawer | Titre, contenu, fermeture, actions ; tailles 480/640/800 px | Piège de focus, Escape adapté, retour du focus ; scroll interne limité |
| Sidebar / Header | Identité, navigation, actions ; 256 px / 72 px compacte | Repère navigation ; menu mobile accessible, zone active claire |
| Charts / Timeline | Titre, légende, échelle, valeur / date | Fournir alternative textuelle ou tableau de données ; ne pas colorer sans étiquettes |
| Empty / Loading / Error | Icône facultative, message, action ou indicateur | Expliquer la situation et la reprise possible ; ne pas simuler des résultats |

### Tableau métier détaillé [P]

Densité standard : ligne 48 px, entête 44 px, cellule `12px 16px`, tri sur entête avec état visible ; colonnes Montant, Pourcentage et Surface à droite ; dates au format `JJ/MM/AAAA`, euros avec séparateur de milliers (`1 250 000,00 €`). Un tableau financier doit séparer **budget, engagé, payé, reste à réaliser** et expliciter le statut des données ; la couleur sectorielle indique l'opération, non la performance financière.

### Exemple CSS : bouton principal

```css
.epfa-button {
  min-height:var(--button-height); padding:0 20px;
  display:inline-flex; align-items:center; justify-content:center; gap:8px;
  border-radius:var(--radius-md); font:700 14px/20px var(--font-heading);
  cursor:pointer; transition:background-color .15s ease;
}
.epfa-button--primary {background:var(--color-primary); color:#fff; border:1px solid var(--color-primary);}
.epfa-button--primary:hover {background:#454441;}
.epfa-button:focus-visible {outline:3px solid var(--color-focus); outline-offset:3px;}
.epfa-button:disabled {opacity:.5;cursor:not-allowed;}
@media(prefers-reduced-motion:reduce){.epfa-button{transition:none}}
```

## 7. Responsive et accessibilité

| Axe | Standard cible [P] | Validation nécessaire |
|---|---|---|
| Breakpoints | `<640` mobile ; `640–1023` tablette ; `>=1024` desktop | Vérifier selon contenu et zoom |
| Contraste textuel | WCAG AA : `>=4,5:1` normal ; `>=3:1` grand texte | Mesurer toutes les combinaisons |
| Contraste non textuel | `>=3:1` pour contrôles / éléments pertinents | Contrôler frontières et focus |
| Touch target | viser 44×44 px ; minimum WCAG 2.2 AA de 24×24 px sous conditions | Test tactile et densité |
| Clavier | Tab, Shift+Tab, Escape, Enter, Space selon sémantique | Audit complet |
| Reflow / zoom | Fonctionnalité conservée avec zoom et petit viewport | Vérifier sans perte de données |
| Mouvement | Respect `prefers-reduced-motion` | Tester transitions |
| Tableaux complexes | Défilement horizontal avec repère de colonnes ; alternative pour vues critiques | Vérifier lecteur d'écran |
| Photographie | Texte sur zone isolée ou fond adapté ; texte alternatif si informatif | Contraste / cadrage responsive |

**Risque identifié** : des couleurs telles que le jaune, le vert pomme ou le bleu clair ne garantissent pas la lisibilité d'un texte blanc. Ne pas annoncer la conformité WCAG AA sans campagne de tests. Le logo officiel n'est pas recalculé ni recoloré pour résoudre un contraste : choisir plutôt l'asset et le fond adaptés.

## 8. Guide d'implémentation

```text
epfa-design-system/
├─ assets/
│  ├─ banner/Guyane-fleuve.jpg
│  ├─ logo/{rond,complet,horizontal}.png
│  └─ pillars/{ascendant,parallele}.png
├─ tokens/{primitives,semantic,components}.json
├─ styles/{fonts,tokens,base}.css
├─ components/{Button,Input,Select,Badge,Card,DataTable,KPI,Sidebar,Modal}/
└─ docs/{brand,usage,accessibility,qa}.md
```

**Workflow recommandé** : 1) garder les fichiers d'origine intacts ; 2) établir un registre d'assets avec nom, résolution, transparence, variante et usage ; 3) centraliser les tokens ; 4) construire les composants avec story/états ; 5) comparer visuellement les pages institutionnelles à la charte ; 6) auditer les contrastes et comportements clavier ; 7) versionner les changements. **Stack** : compatible Figma, CSS natif, Tailwind, React, Vue ou Angular ; aucun framework n'est imposé.

**Règle de versionnage [P]** : major = rupture visuelle/API ; minor = composant ou token nouveau ; patch = correction sans rupture. L'asset officiel relève d'un suivi distinct : ne pas le mettre à jour par simple décision frontend.

## 9. Exemples d'application

### 9.1 Page institutionnelle — bannière

- Header blanc avec `EPFA_logo complet_ss fond small.png` à une taille qui conserve sa lisibilité.
- Hero avec `Guyane fleuve hight.jpg`, cadré pour afficher l'horizon et le méandre ; titre éditorial dans un panneau blanc séparé.
- Si le logotype doit apparaître **dans la photo**, utiliser `logo rond HD.png` et préserver son cercle blanc.
- Un motif `Icono 2.png` peut ponctuer une séparation de section sans former un cadre répétitif de chaque carte.
- CTA principal gris foncé ; navigation et contenus en Avenir/DIN selon disponibilité des licences.

### 9.2 Application métier — opérations d'aménagement

**Exemple de données fictives — aucune valeur ci-dessous ne reflète l'avancement réel de l'EPFA.**

| Opération fictive | Domaine | Budget fictif | Avancement fictif | État fictif |
|---|---|---:|---:|---|
| Opération Alpha | Aménagement urbain | 15 000 000 € | 62 % | En cours |
| Opération Beta | Action foncière | 3 250 000 € | 28 % | À arbitrer |
| Opération Gamma | Institutionnel | 8 400 000 € | 85 % | En cours |

Disposition : sidebar à gauche, header et filtres en haut, quatre KPI, tableau de détail, progression par opération. Utiliser les couleurs sectorielles comme repère de **domaine** uniquement ; employer les couleurs de feedback et des libellés pour les statuts. Sur mobile, masquer la sidebar dans un drawer et convertir les filtres complexes en panneau dédié.

### 9.3 Rapport et présentation

Couverture : photographie panoramique, typographie de titre Bebas Neue, logo officiel dans une zone à forte lisibilité, piliers dans l'une des compositions de référence. Pages intérieures : titres DIN, texte Avenir, rapport signal/bruit modéré, tableaux sobres et accent sectoriel limité à la rubrique du document.

## 10. Traçabilité, écarts et arbitrages

| Sujet | Confirmé | Complément / risque / action |
|---|---|---|
| Sept couleurs sectorielles | [C] Codes HEX et secteur | Ne pas substituer les couleurs sémantiques UI [P] |
| Logos | [C] Variantes et interdictions | Valider tailles numériques et zone de protection par version |
| Sept piliers | [C] Composition et sens | Utiliser l'image entière, pas un dessin substitutif |
| Photographie de bannière | [C] Asset fourni | Cadrage selon support [P] |
| Polices | [C] Quatre familles | Vérifier licences DIN/Avenir |
| Dimensions UI | Non spécifiées en 2018 | Échelle proposée [P] |
| Contrastes accessibles | Non garantis dans la charte | Audit avant release |
| Couleurs RVB vs HEX | Certaines incohérences dans la charte | HEX retenu pour usage web, arbitrage à faire confirmer |
| Tailles minimales du logo | Indications variables dans le guide | Utiliser fichiers natifs et demander validation communication |

**Priorités de validation** : (1) déclinaisons logo et usages imprimé/numérique ; (2) confirmation des codes HEX divergents ; (3) licences typographiques ; (4) accessibilité des composants ; (5) bibliothèque de composants et prototypes représentatifs.

## 11. Guide condensé pour IA / designers / développeurs

> **Contexte de projet à réutiliser :** Concevoir pour l'EPFA Guyane avec fidélité à sa charte de 2018. Couleur principale `#2B2A29`, fonds blancs ou `#F0F1EB`. Couleurs sectorielles officielles : aménagement urbain `#516C58`, développement durable `#DDDE4B`, agricole `#FBBB33`, développement économique `#EF7F46`, action foncière `#E94F44`, habitat `#8870AC`, institutionnel `#809ACF`. Accompagnements `#8FC7E9` et `#FDDE66`. Typographies : Bebas Neue pour grands titres en capitales ; DIN pour titres secondaires ; Avenir pour texte courant ; Lora Italic pour citations (DIN et Avenir sous licence). Utiliser les logos fournis sans les redessiner, étirer ou recolorer. Sur une photo, privilégier le logo rond à fond blanc. Employer les motifs originaux `Icono 1` et `Icono 2` avec leur géométrie intégrale ; ne jamais isoler un pilier. Pour l'UI, utiliser une grille 4/8/12 colonnes, spacing 4 px, champs et boutons 44 px, radius 8 px, composants sobrement bordés et CTA principalement gris foncé. Distinguer couleur sectorielle et statut applicatif. Accessibilité : viser WCAG 2.2 AA, focus visible, labels explicites, erreurs textuelles, navigation clavier, responsive et contraste vérifié. Ne pas présenter des tokens UI proposés comme des règles officielles. Toutes les données d'exemple doivent être marquées fictives.

---

**Sources :** Charte graphique EPFA Guyane 2018, 25 diapositives, et onze images supplémentaires fournies (photo, logos et iconographies). **Édition de travail**, à faire approuver avant institutionnalisation.
