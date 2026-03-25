# TD DAO

Bonjour,

Ce dépôt contient mon TD de gouvernance en blockchain. Le but du projet était de mettre en place une petite DAO fonctionnelle avec un token de vote, un governor, un timelock et un contrat cible qui peut etre modifié uniquement par la gouvernance.

J'ai essayé de faire quelque chose de simple, mais propre et surtout qui marche en local et sur Sepolia.

## Ce qu'il y a dans le projet

Dans le projet on retrouve :

- un token de gouvernance `ERC20Votes`
- un `Governor` OpenZeppelin compatible avec Tally
- un `TimelockController`
- un contrat `Box` qui stocke une valeur
- des scripts pour déployer, proposer, voter, queue et executer
- des tests de bout en bout

## Contrats

Les contrats principaux sont :

- `contracts/GovernanceToken.sol`
- `contracts/TDDaoGovernor.sol`
- `contracts/TDDaoTimelock.sol`
- `contracts/Box.sol`

L'idée est la suivante :

1. on déploie le token, le timelock, le governor et la box
2. la `Box` est donnée au `Timelock`
3. le `Governor` recoit les roles pour proposer / executer via le timelock
4. ensuite les changements sur la `Box` passent par une proposition puis un vote

## Paramètres choisis

J'ai pris des valeurs assez courtes pour que la démo soit faisable sans attendre trop longtemps :

- supply initiale : `1 000 000 TDGT`
- voting delay : `1` bloc
- voting period : `20` blocs
- quorum : `4%`
- timelock : `60` secondes
- proposal threshold : `0`

Ce n'est pas forcement des valeurs réalistes pour une vraie DAO, mais pour un TD c'etait plus pratique.

## Installation

```bash
npm install
```

## Variables d'environnement

Dans le `.env` il faut mettre au minimum :

```dotenv
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/...
SEPOLIA_PRIVATE_KEY=...
ETHERSCAN_API_KEY=...
```

## Commandes utiles

Compiler :

```bash
npm run compile
```

Lancer les tests :

```bash
npm test
```

Déployer sur Sepolia :

```bash
npm run deploy:sepolia
```

Créer une proposition :

```powershell
$env:PROPOSAL_VALUE="77"
$env:PROPOSAL_DESCRIPTION="Proposal #1: store 77 in the Box contract"
npm run propose:sepolia
```

Voter :

```powershell
$env:VOTE_SUPPORT="1"
$env:VOTE_REASON="Je vote pour la proposition"
npm run vote:sepolia
```

Mettre en queue puis executer :

```bash
npm run execute:sepolia
```

Préparer une petite démo avec plusieurs wallets :

```powershell
$env:DEMO_VOTER_ADDRESSES="0xWallet1,0xWallet2"
$env:DEMO_VOTER_AMOUNTS="50000,50000"
npm run setup-demo:sepolia
```

## Ce que j'ai testé

Les tests vérifient :

- la délégation des votes
- l'impossibilité de modifier `Box` directement
- le cycle complet d'une proposition
- un cas ou une proposition est battue

Actuellement les tests passent.

## Déploiement / preuve du fonctionnement

Le projet a aussi été utilisé sur Sepolia.

J'ai :

- déployé les contrats
- créé une vraie proposition on-chain
- voté
- mis la proposition en queue
- executé la proposition

Au final la valeur de `Box` passe à `77`, ce qui montre que la gouvernance a bien marché.

Les infos de déploiement et de proposition sont dans le dossier `governance-data/`.

## Tally

Le governor est compatible Tally car il repose sur OpenZeppelin `Governor` avec `ERC20Votes` + `TimelockController`.

J'ai aussi préparé un fichier `TALLY_SETUP.md` avec les infos utiles si jamais il faut refaire la manip ou montrer ça plus clairement.

## Remarque perso

J'ai voulu faire un projet pas trop gros, mais qui montre vraiment tout le cycle de gouvernance. Le plus important pour moi c'etait de ne pas juste déployer des contrats, mais de prouver que la proposition allait jusqu'a l'execution.

Il y a surement des améliorations possibles, surtout pour faire une DAO plus réaliste, mais pour un TD je pense que le projet couvre bien les notions demandées.
