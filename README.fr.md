# opencode-projet-launcher

[English](README.md) · [Français](README.fr.md)

Un plugin [OpenCode](https://opencode.ai) qui ajoute des actions rapides pour
ouvrir le dossier de la session courante — ton projet **ou un worktree
OpenCode** — dans une app macOS native, depuis l'**app Desktop** ou le **TUI**.

- 🖱️ **Bouton dans l'en-tête de session** — un menu présent dans chaque
  session : VS Code, Xcode, Android Studio, Finder, iTerm2, Warp (les apps non
  installées sont grisées). Chaque entrée porte l'icône de l'app, tout comme le
  sous-menu du menu projet, le sélecteur et la pill de titlebar.
- 📁 **Menu projet** — un sous-menu « Ouvrir dans… » dans le menu du
  projet/dossier.
- ⌨️ **Palette de commandes** — commandes « Ouvrir le dossier dans … » avec un
  sélecteur par défaut sur `⌘⇧O`, raccourcis modifiables dans *Settings >
  Shortcuts*.
- 💊 **Pill de titlebar** — relance la dernière app utilisée en un clic.
- 🖥️ **TUI** — `leader+o` ouvre un sélecteur ; chaque app a aussi une commande
  palette et une commande slash (`/open-in-vscode`, …).

macOS uniquement. Fonctionne sur n'importe quel dossier où OpenCode a une
session, worktrees compris.

![Illustration : le dossier de la session OpenCode ouvert dans VS Code, Xcode, Android Studio, iTerm2, Warp ou Finder](docs/img/hero.svg)

## Prérequis

- [OpenCode](https://opencode.ai) **2.4+** (app Desktop pour la partie GUI,
  terminal pour la partie TUI).
- macOS (version récente). Seules les apps installées sont activées.

## Installation

Depuis le dépôt GitHub (pas besoin de compte npm) :

```sh
opencode plugin add github:Infomaniak/opencode-plugin-projet-launcher#main
```

`#main` suit la branche main : le plugin se met à jour tout seul. Pour figer la
version, retire `#main` et mets à jour manuellement avec `opencode plugin
update github:Infomaniak/opencode-plugin-projet-launcher`.

L'app Desktop lit ses plugins dans le `opencode.json(c)` global — vérifie que
le plugin y figure :

```jsonc
// ~/.config/opencode/opencode.jsonc
{
  "plugins": ["github:Infomaniak/opencode-plugin-projet-launcher#main"]
}
```

Puis contrôle **Settings > Extensions > Plugins** dans l'app Desktop : le
plugin doit être listé avec son interrupteur activé. Dans le TUI, `/reload`
(ou un redémarrage) charge la partie TUI.

## Options

Configure le plugin dans l'entrée `plugins` de `opencode.json(c)` :

```jsonc
{
  "plugins": [
    {
      "package": "github:Infomaniak/opencode-plugin-projet-launcher#main",
      "options": {
        "apps": ["vscode", "android-studio", "finder"],
        "customApps": [
          {
            "id": "intellij",
            "name": "IntelliJ IDEA",
            "command": "open -a \"IntelliJ IDEA\""
          }
        ],
        "defaultApp": "vscode"
      }
    }
  ]
}
```

| Option | Type | Description |
|---|---|---|
| `apps` | `string[]` | Sous-ensemble et ordre des apps intégrées : `vscode`, `xcode`, `android-studio`, `finder`, `iterm2`, `warp`. Par défaut : toutes. |
| `customApps` | `{ id, name, command }[]` | Apps supplémentaires lancées via une commande shell arbitraire. Si la commande contient `{dir}`, le placeholder est remplacé par le dossier (quoté) ; sinon le dossier est ajouté en dernier argument. |
| `defaultApp` | `string` | App utilisée par la pill de titlebar avant toute ouverture (défaut : `vscode`). |

Les commandes custom passent par `/bin/zsh -c`. Un lancement encore en cours
après 10 secondes compte comme réussi ; sa sortie ou erreur ultérieure n'est
pas remontée.

## Utilisation

### App Desktop

- **En-tête de session** — clique sur l'icône du launcher : choisis une app, le
  dossier de la session courante (projet ou worktree) s'ouvre dedans.
- **Menu projet** — ouvre le menu du projet/dossier dans l'en-tête de session
  et utilise le sous-menu « Ouvrir dans… ».
- **Palette de commandes** — `⌘K` / `⌘P`, puis « Ouvrir le dossier dans … ».
  Chaque app a sa commande ; le sélecteur est lié à `⌘⇧O` par défaut et tous
  les raccourcis se changent dans *Settings > Shortcuts*.
- **Pill de titlebar** — un clic rouvre le dossier dans la dernière app
  utilisée.

### TUI

- `leader+o` — choisis une app dans la liste (les apps non installées sont
  marquées).
- Commandes palette : « Open directory in VS Code », « Open directory in
  Xcode », …
- Commandes slash : `/open-in`, `/open-in-vscode`, `/open-in-xcode`,
  `/open-in-android-studio`, `/open-in-finder`, `/open-in-iterm2`,
  `/open-in-warp` (alias : `/ouvrir-dans`).

## Dépannage

- `opencode plugin add …` affiche une aide commençant par
  `opencode plugin <module>` ? C'est le CLI **OpenCode V1**, généralement
  installé via npm (`npm i -g opencode-ai` distribue la branche 1.x). Ce plugin
  exige **OpenCode 2.4+** : désinstalle le package npm (`npm uninstall -g
  opencode-ai`), installe le V2 avec
  `curl -fsSL https://opencode.ai/install | bash`, puis vérifie que
  `opencode --version` affiche bien un 2.x avant de réessayer.
- L'API GUI des plugins est encore **expérimentale** en amont. Si une nouvelle
  version d'OpenCode casse l'UI Desktop, regarde si ce dépôt a une mise à jour,
  puis recharge via *Settings > Extensions > Plugins > Reload*.
- Le plugin est chargé par le server : `opencode api get
  "/api/plugin?directory=<projet>"` doit lister `projet-launcher` avec les
  features `server`, `tui` et `gui`. Les logs sont dans
  `~/.local/share/opencode/log/opencode.log`.
- Une app reste grisée alors qu'elle est installée ? La détection regarde
  `/Applications/<Nom>.app` et `~/Applications/<Nom>.app`, plus les copies
  versionnées de Xcode (`Xcode-27.2.0.app`, `Xcode-beta.app`, comme celles
  laissées par le gestionnaire Xcodes.app). Pour les autres emplacements,
  déclare-la en `customApp`.

## Développement

```sh
npm install
npm run build:dist    # build le bundle GUI (dist/gui-experimental.cjs)
npm run build:dist -- --watch
npm run check         # typecheck
```

Le script de build s'appelle volontairement `build:dist` et non `build` :
certaines builds d'OpenCode déclenchent la préparation npm des dépendances git
pour tout package déclarant un script `build`/`prepare`/`install`, et cette
étape est cassée dans leurs binaires compilés
([anomalyco/opencode#49704](https://github.com/anomalyco/opencode/issues/49704)).
`dist/` est committé : l'installation n'a jamais besoin de builder quoi que ce
soit.

Pointe la config globale vers ton checkout pour développer sur ta machine :

```jsonc
{ "plugins": ["/chemin/absolu/vers/opencode-projet-launcher"] }
```

Chaque `vite build` recharge la partie GUI dans les fenêtres ouvertes ; un
changement de config (ou `opencode service restart`) recharge les parties
server et TUI.

## Publication d'une release

`dist/` est commité volontairement : les installations depuis GitHub reçoivent
le bundle GUI pré-buildé. Pour couper une release :

```sh
npm version <patch|minor|major>
git push --follow-tags
gh release create v<version> --title "v<version>" --generate-notes
```

## Licence

[Apache-2.0](LICENSE)

Les noms et logos des apps sont des marques de leurs propriétaires respectifs ;
les icônes embarquées servent uniquement à identifier les apps que ce plugin
ouvre.
