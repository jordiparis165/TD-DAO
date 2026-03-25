# Tally Setup

Cette fiche contient tout ce qu'il faut saisir dans Tally pour rattacher la DAO déjà déployée sur Sepolia.

## Contrats à enregistrer

- Réseau : `Sepolia`
- Governor : `0x91e82E73f2b21AB122dc486fb9aB8406680A76c0`
- Token : `0x6B9a7386c1099ff3aBfFd1bd7FAA562dDa52AF9f`
- Timelock : `0x43Cc06AF6AA1C913572E7d4e80DBef02f639745c`
- Contrat gouverné de démonstration : `0xeF6C1d1e42FfE5F73fE2F8ebf22bDCb7eec69839`

## Infos d'organisation prêtes à coller

- Nom : `TD DAO`
- Tagline : `DAO de gouvernance OpenZeppelin déployée sur Sepolia`
- Description :

```text
DAO académique réalisée pour le TD Governance. Elle repose sur un token ERC20Votes, un TimelockController et un Governor OpenZeppelin compatible Tally. Une proposition on-chain a déjà été créée, votée, mise en queue et exécutée sur Sepolia.
```

## Liens utiles

- Governor Etherscan : `https://sepolia.etherscan.io/address/0x91e82E73f2b21AB122dc486fb9aB8406680A76c0#code`
- Token Etherscan : `https://sepolia.etherscan.io/address/0x6B9a7386c1099ff3aBfFd1bd7FAA562dDa52AF9f#code`
- Timelock Etherscan : `https://sepolia.etherscan.io/address/0x43Cc06AF6AA1C913572E7d4e80DBef02f639745c#code`
- Box Etherscan : `https://sepolia.etherscan.io/address/0xeF6C1d1e42FfE5F73fE2F8ebf22bDCb7eec69839#code`

## Ce que Tally doit détecter

- Governor name : `TD DAO Governor`
- Token name : `TD Governance Token`
- Token symbol : `TDGT`
- Clock mode : `mode=blocknumber&from=default`
- Voting delay : `1`
- Voting period : `20`
- Proposal threshold : `0`
- Quorum : `4 / 100`
- Timelock delay : `60` secondes

## Procédure exacte

1. Aller sur `https://www.tally.xyz/`
2. Cliquer sur `Get Started`
3. Choisir `Deploy myself`
4. Choisir `Deploy contracts yourself`
5. Renseigner les champs d'organisation avec les informations ci-dessus
6. Coller l'adresse du governor `0x91e82E73f2b21AB122dc486fb9aB8406680A76c0`
7. Vérifier que Tally détecte bien le token et le timelock associés
8. Valider avec `Add Governor`

## Vérification locale avant capture d'écran

```bash
npm run tally:check:sepolia
```

## Éléments à montrer dans le rendu

- La page Tally de l'organisation
- L'adresse du governor reconnue par Tally
- Le token `TDGT` reconnu par Tally
- La répartition des tokens vers au moins 2 wallets de démonstration
- La délégation des votes depuis ces wallets
- Au moins 2 votes distincts visibles sur la proposition
- Au moins une proposition visible dans Tally
- La proposition exécutée avec la valeur finale `77` dans `Box`

## Démo recommandée pour viser la meilleure note

1. Préparer deux wallets Sepolia secondaires
2. Distribuer les tokens avec :

```powershell
$env:DEMO_VOTER_ADDRESSES="0xWallet1,0xWallet2"
$env:DEMO_VOTER_AMOUNTS="50000,50000"
npm run setup-demo:sepolia
```

3. Depuis chaque wallet, appeler `delegate(<son_adresse>)` sur le token `TDGT`
4. Créer la proposition puis voter depuis plusieurs wallets
5. Capturer Tally et Etherscan pour montrer :

- les comptes participants
- le nombre de votes
- le statut `Executed`
- la valeur finale de `Box`
