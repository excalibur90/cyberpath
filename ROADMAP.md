<!-- Fichier généré par `npm run docs:roadmap` à partir de src/data : ne pas modifier à la main. -->

# Feuille de route CyberPath

De zéro jusqu'au niveau attendu en entreprise : 5 parcours, 39 modules, environ 311 heures de travail. Chaque module renvoie vers sa leçon complète, lisible directement sur GitHub, sans rien installer.

> [!TIP]
> **Comment utiliser cette page.** Commence toujours par les **Fondamentaux**, puis choisis **une** spécialité selon le métier visé.
> Pour chaque module : lis la leçon, vérifie que tu sais faire chaque objectif, fais l'exercice pratique, puis passe au suivant.
> Pour suivre ta progression, fais un *fork* du dépôt et coche les objectifs dans ta copie, ou installe l'application (quiz, révision espacée, labs corrigés).

## Vue d'ensemble

```mermaid
flowchart LR
    FD["Fondamentaux<br/>10 modules · 77 h"]
    soc["Défensif / SOC<br/>9 modules · 76 h"]
    FD --> soc
    grc["GRC – Gouvernance, risques, conformité<br/>8 modules · 65 h"]
    FD --> grc
    cloud["Sécurité du cloud<br/>6 modules · 49 h"]
    FD --> cloud
    appsec["Sécurité applicative et DevSecOps<br/>6 modules · 44 h"]
    FD -.-> appsec
```

| Parcours | Modules | Durée | Métiers visés | Certification cible |
|---|---|---|---|---|
| [Fondamentaux](#fondamentaux) | 10 | 77 h | Tous les métiers de la cybersécurité | [CompTIA Security+](https://www.comptia.org/certifications/security) |
| [Défensif / SOC](#défensif--soc) | 9 | 76 h | Analyste SOC N1/N2/N3, Incident responder (CSIRT/CERT), Threat hunter, Analyste forensique | [Blue Team Level 1 (BTL1)](https://www.securityblue.team/certifications/blue-team-level-1) |
| [GRC – Gouvernance, risques, conformité](#grc--gouvernance-risques-conformité) | 8 | 65 h | Consultant GRC, Auditeur sécurité, Risk manager, RSSI / adjoint RSSI, Chargé de conformité | [ISO/IEC 27001 Lead Implementer](https://pecb.com/fr/education-and-certification-for-individuals/iso-iec-27001) |
| [Sécurité du cloud](#sécurité-du-cloud) | 6 | 49 h | Ingénieur sécurité cloud, Analyste SOC cloud, Consultant sécurité cloud, DevSecOps | [AWS Certified Security – Specialty](https://aws.amazon.com/certification/certified-security-specialty/) |
| [Sécurité applicative et DevSecOps](#sécurité-applicative-et-devsecops) *(spécialité complémentaire)* | 6 | 44 h | Ingénieur sécurité applicative (AppSec), Ingénieur DevSecOps, Security champion, Consultant sécurité du développement | [Certified Secure Software Lifecycle Professional (CSSLP)](https://www.isc2.org/certifications/csslp) |

Les prix des certifications ont été relevés en octobre 2026 : vérifie-les toujours sur le site officiel avant d'acheter.

## Par où commencer selon ta situation

| Ta situation | Conseil |
|---|---|
| **Licence, BUT, BTS** | Suis les Fondamentaux dans l'ordre, sans en sauter : ils couvrent ce que les cours survolent souvent (réseau, Linux, Windows et Active Directory). Vise Security+ ou ISC2 CC en fin de parcours, puis choisis une spécialité pour ton stage. |
| **Master, école d'ingénieur** | Passe le test de positionnement de l'application (ou parcours les objectifs ci-dessous) : valide rapidement ce que tu sais déjà et concentre-toi sur ta spécialité et ses labs. |
| **Reconversion, autodidacte** | Compte 5 à 8 heures par semaine. Les Fondamentaux d'abord, puis le parcours SOC, le plus accessible pour un premier poste. |
| **Déjà en poste (dev, admin, technicien)** | Survole les Fondamentaux pour combler les trous, puis va directement à la spécialité proche de ton métier : AppSec pour un développeur, Cloud ou SOC pour un administrateur. |

Durée totale : environ 77 h pour les Fondamentaux, puis 76 h (Défensif / SOC), 65 h (GRC – Gouvernance, risques, conformité), 49 h (Sécurité du cloud) ou 44 h (Sécurité applicative et DevSecOps). À 5 heures par semaine, les Fondamentaux et une spécialité prennent 6 à 7 mois.

## Fondamentaux

*Le socle sans lequel rien ne tient.* Réseaux, systèmes, cryptographie, web et identité. Que tu sois en licence, en master ou en reconversion, et même si tu as l'impression de ne pas « vraiment » maîtriser tes cours, c'est ici qu'il faut commencer : chaque module reprend les notions depuis la base jusqu'au niveau attendu en entreprise.

**Métiers :** Tous les métiers de la cybersécurité.

| # | Module | Niveau | Durée | Lab dans l'application |
|---|---|---|---|---|
| 1 | [Réseaux : modèles, adressage et routage](src/content/lessons/fd-reseau.md) | Débutant | 8 h | Sous-réseaux à volonté |
| 2 | [Protocoles essentiels : DNS, DHCP, HTTP et TLS](src/content/lessons/fd-protocoles.md) | Débutant | 6 h | – |
| 3 | [Linux pour la sécurité](src/content/lessons/fd-linux.md) | Débutant | 10 h | Force brute SSH dans auth.log |
| 4 | [Faire sa veille cyber](src/content/lessons/fd-veille.md) | Débutant | 3 h | Prioriser une vulnérabilité critique |
| 5 | [Windows et Active Directory](src/content/lessons/fd-windows-ad.md) | Intermédiaire | 10 h | – |
| 6 | [Cryptographie appliquée](src/content/lessons/fd-crypto.md) | Intermédiaire | 8 h | – |
| 7 | [Sécurité des applications web](src/content/lessons/fd-web.md) | Intermédiaire | 10 h | En-têtes HTTP d'une application |
| 8 | [Identité et authentification](src/content/lessons/fd-iam.md) | Intermédiaire | 6 h | – |
| 9 | [Menaces, vulnérabilités et cadres de référence](src/content/lessons/fd-menaces.md) | Intermédiaire | 6 h | – |
| 10 | [Scripting Python pour la sécurité](src/content/lessons/fd-python.md) | Avancé | 10 h | – |

<details>
<summary><strong>Réseaux : modèles, adressage et routage</strong> · Débutant · 8 h</summary>

Comprendre comment les données circulent, du câble jusqu'à l'application.

📖 **Leçon :** [src/content/lessons/fd-reseau.md](src/content/lessons/fd-reseau.md)

**Objectifs : à la fin, tu sais…**

- [ ] Expliquer les couches OSI et TCP/IP et situer chaque protocole
- [ ] Calculer un sous-réseau (CIDR, masque, plage d'hôtes, broadcast)
- [ ] Décrire le rôle d'un switch, d'un routeur, d'une passerelle et d'un NAT
- [ ] Comprendre le fonctionnement de TCP (handshake, ports, états) et d'UDP

**Notions clés :** Modèle OSI vs TCP/IP · Adressage IPv4/IPv6 et CIDR · ARP et adresses MAC · Routage et table de routage · TCP 3-way handshake, flags · NAT et PAT · VLAN

**Exercice pratique :** Installe Wireshark, capture ta propre navigation et retrouve un handshake TCP complet, une requête DNS et une requête ARP. Calcule 10 sous-réseaux à la main puis vérifie avec un calculateur.

**Ressources :**

- [Professor Messer – Network+ (vidéos gratuites)](https://www.professormesser.com/network-plus/n10-009/n10-009-video/n10-009-training-course/) · vidéo, gratuit
- [Cisco Networking Academy](https://www.netacad.com/) · cours, gratuit
- [Documentation Wireshark](https://www.wireshark.org/docs/) · doc, gratuit

</details>

<details>
<summary><strong>Protocoles essentiels : DNS, DHCP, HTTP et TLS</strong> · Débutant · 6 h</summary>

Les protocoles que tu croiseras dans chaque incident et chaque audit.

📖 **Leçon :** [src/content/lessons/fd-protocoles.md](src/content/lessons/fd-protocoles.md)

**Objectifs : à la fin, tu sais…**

- [ ] Décrire une résolution DNS complète (récursive, itérative, types d'enregistrements)
- [ ] Lire une requête et une réponse HTTP (méthodes, codes, en-têtes)
- [ ] Expliquer un handshake TLS 1.3 et le rôle des certificats
- [ ] Repérer ces protocoles dans une capture réseau

**Notions clés :** DNS : A, AAAA, MX, TXT, CNAME, NS · DHCP DORA · HTTP : méthodes, codes de statut, en-têtes, cookies · TLS 1.3 et SNI · SMTP, SPF, DKIM, DMARC

**Exercice pratique :** Utilise dig ou nslookup pour interroger les enregistrements MX et TXT d'un domaine, puis analyse le SPF et le DMARC trouvés. Utilise curl -v sur un site HTTPS et commente chaque ligne de sortie.

**Ressources :**

- [MDN – Aperçu du protocole HTTP](https://developer.mozilla.org/fr/docs/Web/HTTP/Overview) · doc, gratuit
- [The Illustrated TLS 1.3 Connection](https://tls13.xargs.org/) · doc, gratuit
- [Cloudflare Learning – DNS](https://www.cloudflare.com/fr-fr/learning/dns/what-is-dns/) · doc, gratuit

</details>

<details>
<summary><strong>Linux pour la sécurité</strong> · Débutant · 10 h</summary>

Être à l'aise en ligne de commande : indispensable en SOC, en cloud comme en audit.

📖 **Leçon :** [src/content/lessons/fd-linux.md](src/content/lessons/fd-linux.md)

**Objectifs : à la fin, tu sais…**

- [ ] Naviguer et manipuler des fichiers en ligne de commande
- [ ] Comprendre et modifier les permissions (rwx, SUID, propriétaires)
- [ ] Gérer processus, services (systemd) et utilisateurs
- [ ] Lire et filtrer des journaux avec grep, awk, journalctl

**Notions clés :** Arborescence FHS · Permissions et SUID/SGID · Utilisateurs, groupes, sudo · Processus et signaux · systemd et journald · /var/log, auth.log · Pipes et redirections

**Exercice pratique :** Termine les niveaux 0 à 15 de Bandit (OverTheWire). Dans une VM, analyse /var/log/auth.log pour lister les tentatives de connexion SSH échouées par adresse IP en une seule ligne de commande.

**Ressources :**

- [OverTheWire – Bandit](https://overthewire.org/wargames/bandit/) · lab, gratuit
- [Linux Journey](https://linuxjourney.com/) · cours, gratuit

</details>

<details>
<summary><strong>Faire sa veille cyber</strong> · Débutant · 3 h</summary>

Une compétence attendue dans tous les entretiens : se tenir à jour efficacement, sans se noyer.

📖 **Leçon :** [src/content/lessons/fd-veille.md](src/content/lessons/fd-veille.md)

**Objectifs : à la fin, tu sais…**

- [ ] Identifier les sources fiables (CERT-FR, ANSSI, CISA KEV, éditeurs, chercheurs) et leur rôle
- [ ] Distinguer alerte, avis de sécurité, actualité et article de recherche
- [ ] Prioriser une vulnérabilité avec le CVSS, l'EPSS et le catalogue KEV
- [ ] Mettre en place une routine de veille de 15 minutes par jour et la restituer à une équipe

**Notions clés :** Sources primaires vs secondaires · CERT-FR : alertes et avis · Catalogue KEV de la CISA · CVSS et EPSS · Flux RSS et agrégateurs · Routine de veille · Restitution et note de veille

**Exercice pratique :** Pendant une semaine, utilise la page Veille de CyberPath 15 minutes par jour. Choisis chaque jour un article, explique-le en 3 phrases, puis rédige en fin de semaine une note de veille d'une page pour une équipe SOC.

**Ressources :**

- [CERT-FR – alertes et avis](https://www.cert.ssi.gouv.fr/) · doc, gratuit
- [CISA – Known Exploited Vulnerabilities](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) · doc, gratuit
- [FIRST – EPSS](https://www.first.org/epss/) · doc, gratuit

</details>

<details>
<summary><strong>Windows et Active Directory</strong> · Intermédiaire · 10 h</summary>

Plus de 90 % des entreprises tournent sur un Active Directory : c'est la cible principale des attaquants.

📖 **Leçon :** [src/content/lessons/fd-windows-ad.md](src/content/lessons/fd-windows-ad.md)

**Objectifs : à la fin, tu sais…**

- [ ] Expliquer comptes locaux, comptes de domaine, groupes et GPO
- [ ] Décrire l'authentification Kerberos et NTLM
- [ ] Connaître les journaux d'événements de sécurité clés
- [ ] Identifier les mauvaises configurations AD les plus courantes

**Notions clés :** Contrôleur de domaine, forêt, OU · GPO · Kerberos : TGT, TGS, KDC · NTLM et pass-the-hash · Event IDs 4624, 4625, 4688, 4720, 4769 · Comptes à privilèges et tiering

**Exercice pratique :** Monte un petit lab (un contrôleur de domaine Windows Server d'évaluation + un poste client). Crée des utilisateurs, une GPO, puis retrouve les événements 4624 et 4625 dans l'observateur d'événements.

**Ressources :**

- [Microsoft Learn – Active Directory Domain Services](https://learn.microsoft.com/fr-fr/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview) · doc, gratuit
- [ANSSI – Points de contrôle Active Directory](https://www.cert.ssi.gouv.fr/uploads/ad_checklist.html) · doc, gratuit

</details>

<details>
<summary><strong>Cryptographie appliquée</strong> · Intermédiaire · 8 h</summary>

Comprendre ce que la crypto garantit réellement, et surtout ce qu'elle ne garantit pas.

📖 **Leçon :** [src/content/lessons/fd-crypto.md](src/content/lessons/fd-crypto.md)

**Objectifs : à la fin, tu sais…**

- [ ] Distinguer chiffrement symétrique, asymétrique et hachage
- [ ] Expliquer signature numérique, certificat X.509 et PKI
- [ ] Choisir des algorithmes adaptés (AES-GCM, RSA, ECDSA, SHA-256, Argon2)
- [ ] Reconnaître les erreurs classiques (ECB, IV réutilisé, MD5, mot de passe non salé)

**Notions clés :** Confidentialité, intégrité, authenticité · AES et modes (ECB, CBC, GCM) · RSA, Diffie-Hellman, courbes elliptiques · Fonctions de hachage et HMAC · Stockage des mots de passe (sel, bcrypt, Argon2) · PKI, chaîne de certification, révocation

**Exercice pratique :** Avec OpenSSL : génère une paire de clés RSA, signe un fichier, vérifie la signature, puis crée un certificat auto-signé et inspecte-le. Fais les premiers défis de CryptoHack.

**Ressources :**

- [CryptoHack](https://cryptohack.org/) · lab, gratuit
- [ANSSI – Guide de sélection d'algorithmes cryptographiques](https://cyber.gouv.fr/publications/mecanismes-cryptographiques) · doc, gratuit

</details>

<details>
<summary><strong>Sécurité des applications web</strong> · Intermédiaire · 10 h</summary>

Les vulnérabilités web restent la première porte d'entrée : il faut savoir les reconnaître et les corriger.

📖 **Leçon :** [src/content/lessons/fd-web.md](src/content/lessons/fd-web.md)

**Objectifs : à la fin, tu sais…**

- [ ] Expliquer les catégories de l'OWASP Top 10
- [ ] Comprendre la cause racine d'une injection SQL, d'un XSS et d'un CSRF
- [ ] Proposer la bonne correction (requêtes préparées, encodage, jetons, en-têtes)
- [ ] Lire une alerte de WAF et décider s'il s'agit d'un faux positif

**Notions clés :** OWASP Top 10 · Injection SQL · XSS réfléchi, stocké, DOM · CSRF et SameSite · SSRF · Contrôle d'accès défaillant (IDOR) · En-têtes de sécurité (CSP, HSTS)

**Exercice pratique :** Fais les labs « Apprentice » SQL injection et XSS de la PortSwigger Web Security Academy. Pour chacun, écris la correction côté code.

**Ressources :**

- [PortSwigger Web Security Academy](https://portswigger.net/web-security) · lab, gratuit
- [OWASP Top 10](https://owasp.org/Top10/) · doc, gratuit
- [Root-Me (challenges web)](https://www.root-me.org/) · lab, gratuit

</details>

<details>
<summary><strong>Identité et authentification</strong> · Intermédiaire · 6 h</summary>

L'identité est devenue le nouveau périmètre : MFA, SSO et fédération sont partout.

📖 **Leçon :** [src/content/lessons/fd-iam.md](src/content/lessons/fd-iam.md)

**Objectifs : à la fin, tu sais…**

- [ ] Distinguer authentification, autorisation et comptabilité (AAA)
- [ ] Expliquer OAuth 2.0, OpenID Connect et SAML
- [ ] Comparer les types de MFA et leur résistance au phishing
- [ ] Appliquer le moindre privilège et la gestion des comptes à privilèges

**Notions clés :** AAA · MFA, FIDO2 et passkeys · OAuth 2.0 (flows, scopes, tokens) · OpenID Connect et JWT · SAML · RBAC vs ABAC · PAM (gestion des accès à privilèges)

**Exercice pratique :** Décode un JWT sur jwt.io (avec un jeton de test) et explique chaque champ. Dessine le flux OAuth « authorization code + PKCE » de bout en bout.

**Ressources :**

- [OAuth 2.0 simplifié (oauth.net)](https://oauth.net/2/) · doc, gratuit
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) · doc, gratuit

</details>

<details>
<summary><strong>Menaces, vulnérabilités et cadres de référence</strong> · Intermédiaire · 6 h</summary>

Le vocabulaire commun à tous les métiers : risques, vulnérabilités, tactiques des attaquants.

📖 **Leçon :** [src/content/lessons/fd-menaces.md](src/content/lessons/fd-menaces.md)

**Objectifs : à la fin, tu sais…**

- [ ] Définir menace, vulnérabilité, risque et impact sans les confondre
- [ ] Utiliser les CVE, le CVSS et le catalogue KEV pour prioriser
- [ ] Lire une technique MITRE ATT&CK et la relier à une détection
- [ ] Appliquer défense en profondeur, moindre privilège et Zero Trust

**Notions clés :** Triade CIA (DIC) · Menace, vulnérabilité, risque · CVE, CVSS, EPSS, KEV · Cyber Kill Chain · MITRE ATT&CK · Défense en profondeur · Zero Trust

**Exercice pratique :** Choisis une CVE récente du catalogue KEV de la CISA : analyse son score CVSS, la technique ATT&CK associée et la mesure de mitigation.

**Ressources :**

- [MITRE ATT&CK](https://attack.mitre.org/) · doc, gratuit
- [CISA Known Exploited Vulnerabilities](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) · doc, gratuit
- [CERT-FR](https://www.cert.ssi.gouv.fr/) · doc, gratuit

</details>

<details>
<summary><strong>Scripting Python pour la sécurité</strong> · Avancé · 10 h</summary>

Automatiser l'analyse de logs, l'appel d'API et les tâches répétitives.

📖 **Leçon :** [src/content/lessons/fd-python.md](src/content/lessons/fd-python.md)

**Objectifs : à la fin, tu sais…**

- [ ] Lire et parser des fichiers de logs, CSV et JSON
- [ ] Utiliser les expressions régulières pour extraire des indicateurs (IP, domaines, hashes)
- [ ] Appeler une API REST (par exemple VirusTotal ou AbuseIPDB) avec requests
- [ ] Écrire un petit outil en ligne de commande propre (argparse)

**Notions clés :** Structures de données Python · Fichiers, CSV, JSON · Expressions régulières · requests et API REST · argparse · Gestion des secrets (variables d'environnement)

**Exercice pratique :** Écris un script qui lit un fichier auth.log, extrait les IP ayant plus de 5 échecs SSH et produit un rapport JSON trié.

**Ressources :**

- [Documentation Python (FR)](https://docs.python.org/fr/3/tutorial/) · doc, gratuit
- [Automate the Boring Stuff with Python](https://automatetheboringstuff.com/) · cours, gratuit

</details>

### Certifications conseillées · Fondamentaux

1. **Ta cible : Security+** : [CompTIA Security+](https://www.comptia.org/certifications/security) – ≈ 425 $ (≈ 374 € selon une source) · [ISC2 Certified in Cybersecurity (CC)](https://www.isc2.org/certifications/cc) – ≈ 199 à 299 $ (à vérifier) · [SecNumacadémie (MOOC de l'ANSSI)](https://cyber.gouv.fr/le-mooc-secnumacademie) – Gratuit  
   La référence internationale du socle, citée dans plus de 70 000 offres par an aux États-Unis. ISC2 CC et SecNumacadémie ne sont que des alternatives à petit budget.
2. **Option réseau** : [Cisco CCNA (Cisco Certified Network Associate)](https://www.cisco.com/site/us/en/learn/training-certifications/certifications/enterprise/ccna/index.html) – ≈ 300 $ (hors taxes) · [CompTIA Network+](https://www.comptia.org/certifications/network) – ≈ 369 $ (non confirmé)  
   Seulement si tu vises un poste orienté réseau ou industriel : CCNA, la plus reconnue au monde, ou Network+.
3. **Vers l'écosystème ISC2** : [ISC2 SSCP (Systems Security Certified Practitioner)](https://www.isc2.org/certifications/sscp) – ≈ 249 $  
   Un pas vers le CISSP ; un diplôme en informatique peut compter comme année d'expérience.

## Défensif / SOC

*Détecter, analyser, répondre.* Devenir analyste SOC, puis spécialiste en réponse à incident ou en threat hunting. Ce parcours est très orienté pratique : journaux, SIEM, réseau, endpoint et forensique.

**Métiers :** Analyste SOC N1/N2/N3, Incident responder (CSIRT/CERT), Threat hunter, Analyste forensique.
**Prérequis :** Fondamentaux.

| # | Module | Niveau | Durée | Lab dans l'application |
|---|---|---|---|---|
| 1 | [Le SOC et le cycle de réponse à incident](src/content/lessons/soc-role.md) | Débutant | 5 h | – |
| 2 | [Journaux et télémétrie](src/content/lessons/soc-logs.md) | Débutant | 8 h | Création d'un compte administrateur suspect |
| 3 | [Analyse de phishing et d'e-mails](src/content/lessons/soc-phishing.md) | Débutant | 5 h | En-têtes d'un e-mail de phishing |
| 4 | [SIEM et ingénierie de détection](src/content/lessons/soc-siem.md) | Intermédiaire | 12 h | Chasse dans le SIEM : un administrateur qui rebondit |
| 5 | [Analyse du trafic réseau](src/content/lessons/soc-reseau.md) | Intermédiaire | 8 h | Repérer un beacon dans les logs proxy |
| 6 | [Threat intelligence et MITRE ATT&CK](src/content/lessons/soc-cti.md) | Intermédiaire | 6 h | – |
| 7 | [Détection sur les postes et threat hunting](src/content/lessons/soc-edr.md) | Avancé | 10 h | Arbre de processus d'un poste infecté |
| 8 | [Forensique numérique](src/content/lessons/soc-forensic.md) | Avancé | 12 h | Chronologie d'une compromission |
| 9 | [Analyse de malware de base](src/content/lessons/soc-malware.md) | Avancé | 10 h | Écrire une règle YARA sans faux positif |

<details>
<summary><strong>Le SOC et le cycle de réponse à incident</strong> · Débutant · 5 h</summary>

Comprendre l'organisation d'un SOC et le déroulé d'un incident, de l'alerte à la clôture.

📖 **Leçon :** [src/content/lessons/soc-role.md](src/content/lessons/soc-role.md)

**Objectifs : à la fin, tu sais…**

- [ ] Décrire les rôles N1, N2, N3 et les interactions avec le CSIRT
- [ ] Expliquer le cycle de réponse à incident (NIST SP 800-61r3, aligné sur le CSF 2.0)
- [ ] Trier une alerte : vrai positif, faux positif, bénin
- [ ] Rédiger un ticket d'incident clair et exploitable

**Notions clés :** SOC, CSIRT, CERT · Niveaux N1/N2/N3 · NIST SP 800-61r3 · Triage et priorisation · Vrai/faux positif et faux négatif · SLA, MTTD, MTTR · Playbooks et SOAR

**Exercice pratique :** Sur LetsDefend ou TryHackMe (SOC Level 1), traite 5 alertes du début à la fin et rédige pour chacune un ticket structuré (contexte, analyse, verdict, actions).

**Ressources :**

- [NIST SP 800-61r3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) · doc, gratuit
- [LetsDefend](https://letsdefend.io/) · lab
- [TryHackMe](https://tryhackme.com/) · lab

</details>

<details>
<summary><strong>Journaux et télémétrie</strong> · Débutant · 8 h</summary>

Savoir quelles traces laissent les attaques, et où les trouver.

📖 **Leçon :** [src/content/lessons/soc-logs.md](src/content/lessons/soc-logs.md)

**Objectifs : à la fin, tu sais…**

- [ ] Identifier les journaux Windows de sécurité utiles et leurs Event IDs
- [ ] Configurer et lire Sysmon
- [ ] Lire des journaux Linux, proxy, pare-feu et DNS
- [ ] Savoir quelles sources de logs collecter en priorité

**Notions clés :** Event IDs Windows (4624, 4625, 4688, 4697, 4720, 1102) · Sysmon (IDs 1, 3, 11, 13, 22) · Syslog · Journaux proxy, DNS, pare-feu · Normalisation et horodatage (UTC) · Politique d'audit Windows

**Exercice pratique :** Installe Sysmon avec une configuration communautaire sur une VM Windows, lance quelques commandes PowerShell et retrouve-les dans les événements Sysmon ID 1.

**Ressources :**

- [Microsoft – Sysmon](https://learn.microsoft.com/fr-fr/sysinternals/downloads/sysmon) · doc, gratuit
- [Configuration Sysmon (SwiftOnSecurity)](https://github.com/SwiftOnSecurity/sysmon-config) · doc, gratuit
- [ANSSI – Guide de journalisation Windows en environnement AD (à chercher dans les publications)](https://cyber.gouv.fr/publications) · doc, gratuit

</details>

<details>
<summary><strong>Analyse de phishing et d'e-mails</strong> · Débutant · 5 h</summary>

Le phishing reste le vecteur d'attaque numéro un : c'est une tâche quotidienne en SOC.

📖 **Leçon :** [src/content/lessons/soc-phishing.md](src/content/lessons/soc-phishing.md)

**Objectifs : à la fin, tu sais…**

- [ ] Analyser les en-têtes d'un e-mail (Received, Return-Path, Authentication-Results)
- [ ] Vérifier SPF, DKIM et DMARC
- [ ] Analyser URL et pièces jointes en sécurité (sandbox, réputation)
- [ ] Définir les actions de réponse (purge, blocage, sensibilisation)

**Notions clés :** En-têtes SMTP · SPF, DKIM, DMARC · Typosquatting · Analyse d'URL et redirections · Pièces jointes malveillantes (macros, LNK, ISO) · Sandboxes

**Exercice pratique :** Sur Blue Team Labs Online, fais un challenge de phishing gratuit et documente toutes les étapes de ton analyse.

**Ressources :**

- [Blue Team Labs Online](https://blueteamlabs.online/) · lab, gratuit
- [PhishTool (analyse d'e-mails)](https://www.phishtool.com/) · lab, gratuit

</details>

<details>
<summary><strong>SIEM et ingénierie de détection</strong> · Intermédiaire · 12 h</summary>

Chercher dans des millions d'événements et écrire des règles qui détectent sans noyer l'équipe.

📖 **Leçon :** [src/content/lessons/soc-siem.md](src/content/lessons/soc-siem.md)

**Objectifs : à la fin, tu sais…**

- [ ] Écrire des requêtes SPL (Splunk) et KQL (Sentinel/Elastic)
- [ ] Construire une règle de corrélation et l'ajuster pour réduire les faux positifs
- [ ] Écrire une règle Sigma et la convertir vers un SIEM
- [ ] Relier une détection à une technique MITRE ATT&CK

**Notions clés :** Architecture SIEM (collecte, parsing, indexation) · SPL · KQL · Règles Sigma · Corrélation et seuils · Tuning et faux positifs · Detection-as-code

**Exercice pratique :** Utilise les données « Boss of the SOC » de Splunk ou un lab Sentinel gratuit : écris 3 détections (bruteforce, création de compte admin, PowerShell encodé) et documente leurs faux positifs.

**Ressources :**

- [Splunk – formations gratuites](https://www.splunk.com/en_us/training/free-courses/overview.html) · cours, gratuit
- [Microsoft Learn – parcours SC-200](https://learn.microsoft.com/fr-fr/credentials/certifications/security-operations-analyst/) · cours, gratuit
- [Sigma (règles de détection)](https://github.com/SigmaHQ/sigma) · doc, gratuit

</details>

<details>
<summary><strong>Analyse du trafic réseau</strong> · Intermédiaire · 8 h</summary>

Repérer un scan, une exfiltration ou un beacon de C2 dans une capture.

📖 **Leçon :** [src/content/lessons/soc-reseau.md](src/content/lessons/soc-reseau.md)

**Objectifs : à la fin, tu sais…**

- [ ] Analyser une capture pcap avec Wireshark (filtres, flux, export d'objets)
- [ ] Comprendre ce que produisent Zeek et Suricata
- [ ] Identifier un beaconing C2 et un tunnel DNS
- [ ] Extraire des indicateurs de compromission d'une capture

**Notions clés :** Filtres d'affichage Wireshark · Reconstitution de flux TCP · IDS/IPS (Suricata, règles) · Zeek (conn.log, dns.log, http.log) · Beaconing et JA3/JA4 · Exfiltration et tunnel DNS

**Exercice pratique :** Télécharge un exercice de malware-traffic-analysis.net (dans une VM isolée) et réponds aux questions en t'appuyant uniquement sur Wireshark.

**Ressources :**

- [Malware-Traffic-Analysis.net](https://www.malware-traffic-analysis.net/) · lab, gratuit
- [Documentation Suricata](https://docs.suricata.io/) · doc, gratuit
- [Documentation Zeek](https://docs.zeek.org/) · doc, gratuit

</details>

<details>
<summary><strong>Threat intelligence et MITRE ATT&CK</strong> · Intermédiaire · 6 h</summary>

Passer des indicateurs isolés aux comportements des attaquants.

📖 **Leçon :** [src/content/lessons/soc-cti.md](src/content/lessons/soc-cti.md)

**Objectifs : à la fin, tu sais…**

- [ ] Distinguer IOC et TTP, et appliquer la pyramide de la douleur
- [ ] Utiliser ATT&CK pour cartographier un incident
- [ ] Exploiter des sources CTI (CERT-FR, MISP, OpenCTI)
- [ ] Rédiger une fiche de renseignement exploitable

**Notions clés :** IOC vs TTP · Pyramide de la douleur · Matrice ATT&CK et ATT&CK Navigator · Diamond Model · MISP et OpenCTI · TLP (Traffic Light Protocol)

**Exercice pratique :** Prends un rapport du CERT-FR sur un groupe d'attaquants, extrais les TTP et cartographie-les dans ATT&CK Navigator.

**Ressources :**

- [ATT&CK Navigator](https://mitre-attack.github.io/attack-navigator/) · lab, gratuit
- [MISP Project](https://www.misp-project.org/) · doc, gratuit
- [OpenCTI](https://filigran.io/solutions/open-cti/) · doc, gratuit

</details>

<details>
<summary><strong>Détection sur les postes et threat hunting</strong> · Avancé · 10 h</summary>

Comprendre ce que voit un EDR et chasser proactivement les attaquants.

📖 **Leçon :** [src/content/lessons/soc-edr.md](src/content/lessons/soc-edr.md)

**Objectifs : à la fin, tu sais…**

- [ ] Analyser un arbre de processus suspect
- [ ] Repérer les mécanismes de persistance courants
- [ ] Reconnaître l'abus de binaires légitimes (LOLBins)
- [ ] Mener une chasse guidée par une hypothèse

**Notions clés :** Arbre de processus et relations parent/enfant · Persistance (Run keys, tâches planifiées, services, WMI) · LOLBins (LOLBAS) · Injection de processus · Dump de LSASS et vol d'identifiants · Hunting par hypothèse

**Exercice pratique :** Sur CyberDefenders, fais un challenge « Endpoint Forensics » et rédige l'hypothèse de chasse qui aurait permis de détecter l'attaque plus tôt.

**Ressources :**

- [LOLBAS Project](https://lolbas-project.github.io/) · doc, gratuit
- [CyberDefenders](https://cyberdefenders.org/) · lab, gratuit

</details>

<details>
<summary><strong>Forensique numérique</strong> · Avancé · 12 h</summary>

Reconstituer ce qui s'est passé, avec des preuves recevables.

📖 **Leçon :** [src/content/lessons/soc-forensic.md](src/content/lessons/soc-forensic.md)

**Objectifs : à la fin, tu sais…**

- [ ] Appliquer l'ordre de volatilité et la chaîne de conservation des preuves
- [ ] Analyser un dump mémoire avec Volatility 3
- [ ] Exploiter les artefacts Windows (Prefetch, Amcache, ShimCache, MFT, registre)
- [ ] Construire une chronologie (timeline) d'incident

**Notions clés :** Ordre de volatilité · Chaîne de conservation (chain of custody) · Acquisition disque et mémoire, hash · Volatility 3 · Artefacts Windows · Super-timeline (plaso)

**Exercice pratique :** Sur CyberDefenders, fais un challenge d'analyse mémoire avec Volatility 3 et produis une chronologie de l'attaque.

**Ressources :**

- [Volatility Foundation](https://volatilityfoundation.org/) · doc, gratuit
- [Outils d'Eric Zimmerman](https://ericzimmerman.github.io/) · doc, gratuit

</details>

<details>
<summary><strong>Analyse de malware de base</strong> · Avancé · 10 h</summary>

Comprendre ce que fait un échantillon pour en extraire des détections.

📖 **Leçon :** [src/content/lessons/soc-malware.md](src/content/lessons/soc-malware.md)

**Objectifs : à la fin, tu sais…**

- [ ] Monter un environnement d'analyse isolé et sûr
- [ ] Mener une analyse statique (chaînes, imports, entropie, hash)
- [ ] Mener une analyse dynamique (procmon, trafic réseau, sandbox)
- [ ] Écrire une règle YARA

**Notions clés :** Lab isolé (VM, snapshots, réseau host-only) · Format PE · Analyse statique vs dynamique · Packers et obfuscation · Règles YARA · Sandboxes (ANY.RUN, Triage)

**Exercice pratique :** Dans une VM isolée (REMnux ou FLARE-VM), analyse un échantillon pédagogique fourni par un challenge CyberDefenders, puis écris une règle YARA qui le détecte.

**Ressources :**

- [Documentation YARA](https://yara.readthedocs.io/) · doc, gratuit
- [REMnux](https://remnux.org/) · lab, gratuit

</details>

### Certifications conseillées · Défensif / SOC

1. **Ta cible : BTL1** : [Blue Team Level 1 (BTL1)](https://www.securityblue.team/certifications/blue-team-level-1) – ≈ 399 £ (≈ 490 $) · [TryHackMe Security Analyst Level 1 (SAL1)](https://tryhackme.com/certification/security-analyst-level-1) – ≈ 349 $ (≈ 297 $ avec Premium)  
   La preuve pratique la plus connue des recruteurs SOC. SAL1 si tu veux une progression plus guidée avant.
2. **Compétence SIEM** : [Microsoft SC-200 (Security Operations Analyst)](https://learn.microsoft.com/fr-fr/credentials/certifications/security-operations-analyst/) – ≈ 165 $ (prix ajusté par pays) · [Splunk Core Certified User / Power User](https://www.splunk.com/en_us/training/certification-track/splunk-core-certified-power-user.html) – 130 $ par examen  
   Choisis selon le SIEM le plus cité dans les offres qui t'intéressent.
3. **Se démarquer** : [CyberDefenders Certified CyberDefender (CCD)](https://cyberdefenders.org/blue-team-training/courses/certified-cyberdefender-certification/) – Quelques centaines de dollars (à vérifier) · [HTB Certified Defensive Security Analyst (CDSA)](https://academy.hackthebox.com/preview/certifications/htb-certified-defensive-security-analyst) – ≈ 210 $ (voucher) + accès au parcours · [OffSec Defense Analyst (OSDA)](https://www.offsec.com/soc200-osda) – ≈ 1 749 $ (cours + examen) · [CompTIA CySA+](https://www.comptia.org/certifications/cybersecurity-analyst) – ≈ 439 $  
   Une seule, selon ton budget : CCD ou CDSA pour la pratique, OSDA pour la marque OffSec, CySA+ si un employeur la demande.
4. **Spécialisation N2 et N3** : [GIAC Certified Incident Handler (GCIH)](https://www.giac.org/certifications/certified-incident-handler-gcih/) – ≈ 979 à 999 $ (examen seul) · [GIAC Certified Forensic Analyst (GCFA)](https://www.giac.org/certifications/certified-forensic-analyst-gcfa/) – 999 $ (examen seul) · [GIAC Certified Intrusion Analyst (GCIA)](https://www.giac.org/certifications/certified-intrusion-analyst-gcia/) – 999 $ (examen seul) · [Blue Team Level 2 (BTL2)](https://securityblue.team/btl2) – ≈ 1 999 £ (≈ 2 600 $) · [GIAC Reverse Engineering Malware (GREM)](https://www.giac.org/certifications/reverse-engineering-malware-grem/) – 999 $ (examen seul)  
   GIAC selon ta spécialité, souvent financées par l'employeur (999 $ l'examen seul). BTL2 prolonge BTL1.

## GRC – Gouvernance, risques, conformité

*Piloter la sécurité et la conformité.* ISO 27001, EBIOS Risk Manager, RGPD, NIS2, DORA, audit et continuité. Le parcours vers les métiers de consultant GRC, d'auditeur et, à terme, de RSSI, avec une forte orientation vers le marché français.

**Métiers :** Consultant GRC, Auditeur sécurité, Risk manager, RSSI / adjoint RSSI, Chargé de conformité.
**Prérequis :** Fondamentaux.

| # | Module | Niveau | Durée | Lab dans l'application |
|---|---|---|---|---|
| 1 | [Fondamentaux de la gouvernance](src/content/lessons/grc-gouvernance.md) | Débutant | 5 h | – |
| 2 | [Cadre réglementaire français et européen](src/content/lessons/grc-reglementation.md) | Débutant | 8 h | – |
| 3 | [ISO/IEC 27001:2022 et le SMSI](src/content/lessons/grc-iso27001.md) | Intermédiaire | 12 h | – |
| 4 | [Analyse de risques : ISO 27005 et EBIOS RM](src/content/lessons/grc-risques.md) | Intermédiaire | 12 h | Analyse de risque d'une clinique |
| 5 | [Audit et contrôle](src/content/lessons/grc-audit.md) | Intermédiaire | 8 h | Classer les constats d'un audit ISO 27001 |
| 6 | [Continuité d'activité et gestion de crise](src/content/lessons/grc-continuite.md) | Avancé | 8 h | Rançongiciel : les objectifs de reprise sont-ils tenus ? |
| 7 | [Cycle de vie et effacement des données](src/content/lessons/grc-donnees.md) | Intermédiaire | 6 h | – |
| 8 | [Tiers, indicateurs et pilotage](src/content/lessons/grc-tiers.md) | Avancé | 6 h | – |

<details>
<summary><strong>Fondamentaux de la gouvernance</strong> · Débutant · 5 h</summary>

Qui décide de quoi, et comment la sécurité s'organise dans une entreprise.

📖 **Leçon :** [src/content/lessons/grc-gouvernance.md](src/content/lessons/grc-gouvernance.md)

**Objectifs : à la fin, tu sais…**

- [ ] Distinguer gouvernance, management et opérations
- [ ] Décrire les rôles RSSI, DPO, DSI, comité de direction et propriétaires de risques
- [ ] Structurer une PSSI et ses documents d'application
- [ ] Faire la différence entre loi, réglementation, norme et bonne pratique

**Notions clés :** Gouvernance vs management · RSSI, DPO, propriétaire de risque · PSSI et politiques thématiques · Pyramide documentaire · Lois, normes et référentiels · Appétence au risque

**Exercice pratique :** Rédige le sommaire d'une PSSI pour une PME fictive de 200 personnes, puis une politique de mots de passe d'une page conforme aux recommandations ANSSI.

**Ressources :**

- [ANSSI – Guide d'hygiène informatique](https://cyber.gouv.fr/publications/guide-dhygiene-informatique) · doc, gratuit
- [ANSSI – Publications](https://cyber.gouv.fr/publications) · doc, gratuit

</details>

<details>
<summary><strong>Cadre réglementaire français et européen</strong> · Débutant · 8 h</summary>

RGPD, NIS2, DORA, CRA, AI Act : savoir qui est concerné et ce qui est exigé.

📖 **Leçon :** [src/content/lessons/grc-reglementation.md](src/content/lessons/grc-reglementation.md)

**Objectifs : à la fin, tu sais…**

- [ ] Expliquer les principes et obligations clés du RGPD (registre, AIPD, notification sous 72 h)
- [ ] Décrire le périmètre de NIS2 (entités essentielles et importantes) et sa transposition en France
- [ ] Résumer DORA pour le secteur financier
- [ ] Situer le Cyber Resilience Act et l'AI Act

**Notions clés :** RGPD : bases légales, droits, AIPD · Notification de violation (72 h) · NIS2 : entités essentielles/importantes · DORA · Cyber Resilience Act · AI Act · LPM et OIV · HDS et SecNumCloud

**Exercice pratique :** Pour trois organisations fictives (un hôpital, une fintech, un éditeur de logiciel), détermine quelles réglementations s'appliquent et justifie ta réponse.

**Ressources :**

- [CNIL – Le RGPD](https://www.cnil.fr/fr/reglement-europeen-protection-donnees) · doc, gratuit
- [ANSSI – MonEspaceNIS2](https://monespacenis2.cyber.gouv.fr/) · doc, gratuit

</details>

<details>
<summary><strong>ISO/IEC 27001:2022 et le SMSI</strong> · Intermédiaire · 12 h</summary>

La norme de référence : construire et faire vivre un système de management de la sécurité.

📖 **Leçon :** [src/content/lessons/grc-iso27001.md](src/content/lessons/grc-iso27001.md)

**Objectifs : à la fin, tu sais…**

- [ ] Expliquer la structure de la norme (clauses 4 à 10) et le cycle PDCA
- [ ] Définir un périmètre de SMSI et ses parties intéressées
- [ ] Connaître les 93 mesures de l'annexe A (4 thèmes) et le rôle de l'ISO 27002
- [ ] Rédiger une déclaration d'applicabilité (DdA / SoA)

**Notions clés :** SMSI et PDCA · Clauses 4 à 10 · Annexe A : 93 mesures en 4 thèmes · ISO 27002:2022 · Déclaration d'applicabilité · Indicateurs et revue de direction · Amélioration continue et non-conformités

**Exercice pratique :** Pour une PME fictive, définis le périmètre du SMSI, puis rédige une déclaration d'applicabilité partielle (20 mesures) avec justification d'inclusion ou d'exclusion.

**Ressources :**

- [ISO – Présentation de l'ISO/IEC 27001](https://www.iso.org/fr/standard/27001) · doc, gratuit
- [PECB – ressources ISO 27001](https://pecb.com/fr/education-and-certification-for-individuals/iso-iec-27001) · doc, gratuit

</details>

<details>
<summary><strong>Analyse de risques : ISO 27005 et EBIOS RM</strong> · Intermédiaire · 12 h</summary>

Identifier, évaluer et traiter les risques avec les méthodes utilisées en France.

📖 **Leçon :** [src/content/lessons/grc-risques.md](src/content/lessons/grc-risques.md)

**Objectifs : à la fin, tu sais…**

- [ ] Appliquer le processus d'ISO 27005 (identification, analyse, évaluation, traitement)
- [ ] Dérouler les 5 ateliers d'EBIOS Risk Manager
- [ ] Construire scénarios stratégiques et opérationnels
- [ ] Choisir une option de traitement et suivre le risque résiduel

**Notions clés :** ISO 27005 · Vraisemblance et gravité · EBIOS RM : 5 ateliers · Valeurs métier et biens supports · Sources de risque et objectifs visés · Écosystème et parties prenantes · Traitement : réduire, transférer, éviter, accepter

**Exercice pratique :** Mène les ateliers 1 et 2 d'EBIOS RM pour une clinique fictive : valeurs métier, événements redoutés, couples source de risque / objectif visé.

**Ressources :**

- [ANSSI – La méthode EBIOS Risk Manager](https://cyber.gouv.fr/la-methode-ebios-risk-manager) · doc, gratuit
- [Club EBIOS](https://club-ebios.org/) · doc, gratuit

</details>

<details>
<summary><strong>Audit et contrôle</strong> · Intermédiaire · 8 h</summary>

Vérifier qu'un dispositif de sécurité existe, fonctionne et est efficace.

📖 **Leçon :** [src/content/lessons/grc-audit.md](src/content/lessons/grc-audit.md)

**Objectifs : à la fin, tu sais…**

- [ ] Planifier un audit selon l'ISO 19011 (programme, plan, échantillonnage)
- [ ] Collecter des preuves d'audit (entretiens, documents, observations, tests)
- [ ] Formuler des constats : conformité, non-conformité majeure ou mineure, observation
- [ ] Distinguer audit organisationnel et audit technique (PASSI)

**Notions clés :** ISO 19011 · Audit interne vs audit de certification · Preuves et échantillonnage · Non-conformité majeure/mineure · Rapport d'audit · Qualification PASSI

**Exercice pratique :** À partir de la politique de mots de passe rédigée dans le module Gouvernance, prépare une grille d'audit de 10 points de contrôle et les preuves attendues pour chacun.

**Ressources :**

- [ANSSI – Prestataires d'audit qualifiés (PASSI)](https://cyber.gouv.fr/produits-services-qualifies) · doc, gratuit

</details>

<details>
<summary><strong>Continuité d'activité et gestion de crise</strong> · Avancé · 8 h</summary>

Préparer l'entreprise à survivre à une cyberattaque majeure.

📖 **Leçon :** [src/content/lessons/grc-continuite.md](src/content/lessons/grc-continuite.md)

**Objectifs : à la fin, tu sais…**

- [ ] Réaliser un bilan d'impact sur l'activité (BIA)
- [ ] Définir RTO, RPO, DMIA et PDMA
- [ ] Distinguer PCA, PRA et PCI
- [ ] Organiser un exercice de crise cyber

**Notions clés :** BIA · RTO, RPO, PDMA · PCA, PRA, PCI · ISO 22301 · Cellule de crise · Sauvegardes 3-2-1 et hors ligne · Exercices de crise

**Exercice pratique :** Rédige le scénario d'un exercice de crise ransomware d'une demi-journée, avec les injects et les décisions attendues.

**Ressources :**

- [ANSSI – Organiser un exercice de gestion de crise cyber](https://cyber.gouv.fr/publications/organiser-un-exercice-de-gestion-de-crise-cyber) · doc, gratuit
- [ANSSI – Publications sur la gestion de crise](https://cyber.gouv.fr/publications) · doc, gratuit

</details>

<details>
<summary><strong>Cycle de vie et effacement des données</strong> · Intermédiaire · 6 h</summary>

Classer, ne garder que le nécessaire, puis effacer de façon irréversible et le prouver.

📖 **Leçon :** [src/content/lessons/grc-donnees.md](src/content/lessons/grc-donnees.md)

**Objectifs : à la fin, tu sais…**

- [ ] Placer les mesures de sécurité à chaque étape du cycle de vie de la donnée
- [ ] Fixer des niveaux de classification et des durées de conservation
- [ ] Choisir entre Clear, Purge et Destroy selon le NIST SP 800-88
- [ ] Effacer correctement un disque dur, un SSD, un smartphone et des données dans le cloud
- [ ] Encadrer une destruction par un prestataire et en conserver la preuve

**Notions clés :** Cycle de vie de la donnée · Classification et marquage · Durées de conservation · Supprimer n'est pas effacer · NIST SP 800-88 : Clear, Purge, Destroy · HDD, SSD et appareils mobiles · Effacement cryptographique · Destruction physique et certificat

**Exercice pratique :** Rédige la procédure de fin de vie du parc d'une PME (80 portables à SSD, 2 serveurs, 3 copieurs loués, des données sur AWS) : niveau d'effacement par support, outils, vérification, preuves conservées et clauses à prévoir avec le prestataire.

**Ressources :**

- [NIST SP 800-88 Rev. 2 – Guidelines for Media Sanitization](https://csrc.nist.gov/pubs/sp/800/88/r2/final) · doc, gratuit
- [CNIL – Encadrer la maintenance et la destruction des données](https://www.cnil.fr/fr/securite-encadrer-la-maintenance-et-la-destruction-des-donnees) · doc, gratuit

</details>

<details>
<summary><strong>Tiers, indicateurs et pilotage</strong> · Avancé · 6 h</summary>

Gérer le risque fournisseur et rendre compte à la direction.

📖 **Leçon :** [src/content/lessons/grc-tiers.md](src/content/lessons/grc-tiers.md)

**Objectifs : à la fin, tu sais…**

- [ ] Évaluer et suivre le risque lié aux fournisseurs et sous-traitants
- [ ] Intégrer des clauses de sécurité dans les contrats (PAS)
- [ ] Construire des indicateurs (KPI, KRI) pertinents
- [ ] Présenter un tableau de bord sécurité à un comité de direction

**Notions clés :** Risque tiers et supply chain · Plan d'assurance sécurité (PAS) · Questionnaires de sécurité · KPI vs KRI · Tableau de bord sécurité · Reporting à la direction

**Exercice pratique :** Construis un tableau de bord de 8 indicateurs pour un comité de direction et rédige la note d'une page qui l'accompagne.

**Ressources :**

- [ANSSI – Guide « Maîtriser les risques de l'infogérance » (à chercher dans les publications)](https://cyber.gouv.fr/publications) · doc, gratuit

</details>

### Certifications conseillées · GRC – Gouvernance, risques, conformité

1. **Ta cible : ISO 27001 Lead Implementer** : [ISO/IEC 27001 Lead Implementer](https://pecb.com/fr/education-and-certification-for-individuals/iso-iec-27001) – ≈ 2 890 à 3 790 € HT (formation + examen) · [ISO/IEC 27001 Lead Auditor](https://pecb.com/fr/education-and-certification-for-individuals/iso-iec-27001) – ≈ 2 900 à 3 800 € HT (estimation)  
   Reconnue dans tous les pays qui appliquent la norme. Lead Auditor si tu vises l'audit. Certifie quand un financement est possible (stage, alternance, CPF, OPCO).
2. **Risques et continuité** : [EBIOS Risk Manager](https://cyber.gouv.fr/la-methode-ebios-risk-manager) – ≈ 2 325 à 2 475 € HT (3 jours + examen) · [ISO/IEC 27005 Risk Manager](https://pecb.com/en/education-and-certification-for-individuals/iso-iec-27005) – ≈ 1 000 à 1 900 $ (formation + examen) · [ISO 22301 Lead Implementer (continuité d'activité)](https://pecb.com/en/education/iso-22301-lead-implementer) – ≈ 950 à 3 000 $ (formation + examen)  
   EBIOS RM pour la France (secteur public, défense, NIS 2), ISO 27005 pour l'international, ISO 22301 pour la résilience (DORA).
3. **Une spécialité qui différencie** : [IAPP CIPP/E (Certified Information Privacy Professional / Europe)](https://iapp.org/certify/cippe/) – 550 $ · [ISO/IEC 42001 Lead Implementer (management de l'IA)](https://pecb.com/en/education-and-certification-for-individuals/iso-iec-42001) – ≈ 800 à 3 000 $ (formation + examen)  
   Protection des données (CIPP/E) ou gouvernance de l'IA (ISO 42001), selon le secteur visé.
4. **Objectif de carrière (3 à 5 ans)** : [ISACA CISA (Certified Information Systems Auditor)](https://www.isaca.org/credentialing/cisa) – 575 $ (membre ISACA) ou 760 $ · [ISACA CRISC (Certified in Risk and Information Systems Control)](https://www.isaca.org/credentialing/crisc) – 575 $ (membre ISACA) ou 760 $ · [CISM](https://www.isaca.org/credentialing/cism) – 760 $ (575 $ membre ISACA) · [CISSP](https://www.isc2.org/certifications/cissp) – 749 $  
   CISA pour l'audit, CRISC pour le risque, CISM et CISSP pour piloter. L'examen se passe avant d'avoir toute l'expérience.

## Sécurité du cloud

*Sécuriser AWS, Azure et Kubernetes.* Responsabilité partagée, IAM, réseau, chiffrement, journalisation et conteneurs. Ce parcours relie la technique (SOC, ingénierie) à la conformité (GRC).

**Métiers :** Ingénieur sécurité cloud, Analyste SOC cloud, Consultant sécurité cloud, DevSecOps.
**Prérequis :** Fondamentaux.

| # | Module | Niveau | Durée | Lab dans l'application |
|---|---|---|---|---|
| 1 | [Fondamentaux du cloud et responsabilité partagée](src/content/lessons/cl-bases.md) | Débutant | 5 h | – |
| 2 | [Identités et accès dans le cloud](src/content/lessons/cl-iam.md) | Intermédiaire | 10 h | Audit d'une politique IAM AWS |
| 3 | [Réseau, données et secrets](src/content/lessons/cl-reseau-donnees.md) | Intermédiaire | 8 h | – |
| 4 | [Journalisation et détection dans le cloud](src/content/lessons/cl-detection.md) | Intermédiaire | 8 h | CloudTrail : une clé d'accès qui a fuité |
| 5 | [Conteneurs et Kubernetes](src/content/lessons/cl-conteneurs.md) | Avancé | 10 h | Un pod Kubernetes trop puissant |
| 6 | [Posture, conformité et Infrastructure as Code](src/content/lessons/cl-posture.md) | Avancé | 8 h | – |

<details>
<summary><strong>Fondamentaux du cloud et responsabilité partagée</strong> · Débutant · 5 h</summary>

Comprendre ce que le fournisseur sécurise, et ce qui reste à ta charge.

📖 **Leçon :** [src/content/lessons/cl-bases.md](src/content/lessons/cl-bases.md)

**Objectifs : à la fin, tu sais…**

- [ ] Distinguer IaaS, PaaS, SaaS et les modèles de déploiement
- [ ] Appliquer le modèle de responsabilité partagée
- [ ] Identifier les risques propres au cloud (mauvaise configuration, identités, API)
- [ ] Connaître SecNumCloud et les enjeux de souveraineté

**Notions clés :** IaaS, PaaS, SaaS · Cloud public, privé, hybride · Responsabilité partagée · Régions et zones de disponibilité · Mauvaises configurations · SecNumCloud

**Exercice pratique :** Crée un compte gratuit AWS ou Azure, active immédiatement le MFA sur le compte racine et configure une alerte de budget à 1 €.

**Ressources :**

- [AWS Skill Builder (cours gratuits)](https://skillbuilder.aws/) · cours, gratuit
- [Microsoft Learn – SC-900](https://learn.microsoft.com/fr-fr/credentials/certifications/security-compliance-and-identity-fundamentals/) · cours, gratuit
- [ANSSI – SecNumCloud](https://cyber.gouv.fr/secnumcloud-pour-les-fournisseurs-de-services-cloud) · doc, gratuit

</details>

<details>
<summary><strong>Identités et accès dans le cloud</strong> · Intermédiaire · 10 h</summary>

Dans le cloud, l'identité est le périmètre : la majorité des compromissions passent par l'IAM.

📖 **Leçon :** [src/content/lessons/cl-iam.md](src/content/lessons/cl-iam.md)

**Objectifs : à la fin, tu sais…**

- [ ] Lire et écrire une politique IAM AWS (Effect, Action, Resource, Condition)
- [ ] Expliquer Entra ID, les rôles RBAC Azure et l'accès conditionnel
- [ ] Appliquer le moindre privilège et supprimer les clés d'accès longues
- [ ] Détecter une élévation de privilèges IAM

**Notions clés :** Politiques IAM AWS · Rôles et AssumeRole · Entra ID et RBAC Azure · Accès conditionnel · Identités de charge de travail (workload identity) · Clés d'accès et secrets · Élévation de privilèges IAM

**Exercice pratique :** Fais les niveaux de flaws.cloud, puis écris une politique IAM qui autorise uniquement la lecture d'un bucket S3 précis depuis une adresse IP donnée.

**Ressources :**

- [flaws.cloud](http://flaws.cloud/) · lab, gratuit
- [AWS – Bonnes pratiques IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html) · doc, gratuit

</details>

<details>
<summary><strong>Réseau, données et secrets</strong> · Intermédiaire · 8 h</summary>

Cloisonner, chiffrer et protéger les données et les secrets.

📖 **Leçon :** [src/content/lessons/cl-reseau-donnees.md](src/content/lessons/cl-reseau-donnees.md)

**Objectifs : à la fin, tu sais…**

- [ ] Concevoir un VPC/VNet segmenté (sous-réseaux publics et privés)
- [ ] Utiliser security groups et NACL (ou NSG) correctement
- [ ] Chiffrer au repos et en transit avec KMS / Key Vault
- [ ] Gérer les secrets sans les écrire dans le code

**Notions clés :** VPC/VNet et sous-réseaux · Security groups vs NACL · Endpoints privés · KMS, Key Vault, enveloppe de chiffrement · Gestion des secrets · Buckets publics et fuites de données

**Exercice pratique :** Déploie une architecture à deux niveaux (un serveur public, une base privée) et vérifie que la base est inaccessible depuis Internet.

**Ressources :**

- [AWS Well-Architected – pilier Sécurité](https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/welcome.html) · doc, gratuit
- [flaws2.cloud](http://flaws2.cloud/) · lab, gratuit

</details>

<details>
<summary><strong>Journalisation et détection dans le cloud</strong> · Intermédiaire · 8 h</summary>

Voir ce qui se passe dans un compte cloud et réagir à une compromission.

📖 **Leçon :** [src/content/lessons/cl-detection.md](src/content/lessons/cl-detection.md)

**Objectifs : à la fin, tu sais…**

- [ ] Exploiter CloudTrail, les journaux d'activité Azure et les journaux Entra ID
- [ ] Comprendre GuardDuty, Defender for Cloud et Sentinel
- [ ] Détecter les scénarios classiques (clé volée, désactivation des logs, minage)
- [ ] Dérouler une réponse à incident cloud

**Notions clés :** CloudTrail · Journaux d'activité et de connexion Azure/Entra · GuardDuty · Microsoft Defender for Cloud · Microsoft Sentinel · Réponse à incident cloud

**Exercice pratique :** Active CloudTrail dans un compte de test, crée puis supprime une clé d'accès, et retrouve ces deux événements dans les journaux.

**Ressources :**

- [AWS – Guide de réponse à incident](https://docs.aws.amazon.com/security-ir/latest/userguide/introduction.html) · doc, gratuit
- [Microsoft Learn – Sentinel](https://learn.microsoft.com/fr-fr/azure/sentinel/overview) · doc, gratuit

</details>

<details>
<summary><strong>Conteneurs et Kubernetes</strong> · Avancé · 10 h</summary>

Sécuriser images, clusters et chaîne d'approvisionnement logicielle.

📖 **Leçon :** [src/content/lessons/cl-conteneurs.md](src/content/lessons/cl-conteneurs.md)

**Objectifs : à la fin, tu sais…**

- [ ] Construire une image de conteneur minimale et l'analyser (Trivy)
- [ ] Comprendre le RBAC Kubernetes, les Pod Security Standards et les Network Policies
- [ ] Identifier les risques d'un conteneur privilégié
- [ ] Sécuriser la supply chain (signature d'images, SBOM)

**Notions clés :** Images, couches, registres · Analyse de vulnérabilités d'images · RBAC Kubernetes · Pod Security Standards · Network Policies · Conteneurs privilégiés et évasion · SBOM et signature (Sigstore)

**Exercice pratique :** Analyse une image publique avec Trivy, corrige le Dockerfile pour réduire les vulnérabilités, puis applique une Network Policy « deny all » dans un cluster local (kind ou minikube).

**Ressources :**

- [Kubernetes – Sécurité](https://kubernetes.io/docs/concepts/security/) · doc, gratuit
- [Trivy](https://trivy.dev/) · doc, gratuit

</details>

<details>
<summary><strong>Posture, conformité et Infrastructure as Code</strong> · Avancé · 8 h</summary>

Mesurer et corriger la posture de sécurité à grande échelle.

📖 **Leçon :** [src/content/lessons/cl-posture.md](src/content/lessons/cl-posture.md)

**Objectifs : à la fin, tu sais…**

- [ ] Expliquer le CSPM et l'utiliser pour prioriser les corrections
- [ ] Appliquer les CIS Benchmarks cloud
- [ ] Analyser de l'Infrastructure as Code (Terraform) avant déploiement
- [ ] Relier les contrôles cloud à un référentiel (CSA CCM, ISO 27017)

**Notions clés :** CSPM et CNAPP · CIS Benchmarks · Terraform et IaC · Analyse d'IaC (Checkov) · Policy as code · CSA Cloud Controls Matrix · ISO 27017 et 27018

**Exercice pratique :** Lance Checkov sur un dépôt Terraform volontairement vulnérable, corrige 5 problèmes et explique pour chacun le risque évité.

**Ressources :**

- [CIS Benchmarks](https://www.cisecurity.org/cis-benchmarks) · doc, gratuit
- [Checkov](https://www.checkov.io/) · doc, gratuit
- [CSA – Cloud Controls Matrix](https://cloudsecurityalliance.org/research/cloud-controls-matrix) · doc, gratuit

</details>

### Certifications conseillées · Sécurité du cloud

1. **Découverte (facultatif)** : [Microsoft SC-900 (Security, Compliance & Identity Fundamentals)](https://learn.microsoft.com/fr-fr/credentials/certifications/security-compliance-and-identity-fundamentals/) – ≈ 99 $ (≈ 76 € HT chez un revendeur) · [AWS Certified Cloud Practitioner](https://aws.amazon.com/certification/certified-cloud-practitioner/) – ≈ 100 $ (à vérifier)  
   Une seule, selon le cloud visé.
2. **Ta cible : AWS Security Specialty** : [AWS Certified Security – Specialty](https://aws.amazon.com/certification/certified-security-specialty/) – 300 $ · [Microsoft SC-500 (Cloud and AI Security Engineer)](https://learn.microsoft.com/fr-fr/credentials/) – ≈ 165 $ (prix ajusté par pays) · [Google Professional Cloud Security Engineer](https://cloud.google.com/learn/certification/cloud-security-engineer) – ≈ 200 $ (hors taxes)  
   AWS est le premier cloud mondial. SC-500 si les entreprises visées sont sur Azure, Google Cloud Security Engineer pour la tech et la data.
3. **Conteneurs** : [Certified Kubernetes Security Specialist (CKS)](https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist/) – 445 $ (+ 445 $ pour la CKA prérequise)  
   La sécurité Kubernetes, entièrement pratique (après la CKA).
4. **Pont GRC ↔ cloud** : [CCSK v5 (Certificate of Cloud Security Knowledge)](https://cloudsecurityalliance.org/education/ccsk) – 445 $ (2 tentatives incluses)  
   Indépendante des fournisseurs, n'expire pas.
5. **Objectif de carrière** : [ISC2 CCSP](https://www.isc2.org/certifications/ccsp) – ≈ 599 $  
   Demande de l'expérience.

## Sécurité applicative et DevSecOps

*Construire des logiciels sûrs dès la conception.* Intégrer la sécurité au développement : exigences, modélisation des menaces, code sûr, tests automatisés, chaîne d'approvisionnement logicielle et API. Une spécialité défensive, complémentaire du cloud et de la GRC.

**Métiers :** Ingénieur sécurité applicative (AppSec), Ingénieur DevSecOps, Security champion, Consultant sécurité du développement.
**Prérequis :** Fondamentaux.

| # | Module | Niveau | Durée | Lab dans l'application |
|---|---|---|---|---|
| 1 | [Le cycle de développement sécurisé](src/content/lessons/as-ssdlc.md) | Débutant | 6 h | – |
| 2 | [Modélisation des menaces](src/content/lessons/as-menaces.md) | Intermédiaire | 6 h | – |
| 3 | [Code sûr et revue de code](src/content/lessons/as-code.md) | Intermédiaire | 8 h | Revue de code : l'API de factures |
| 4 | [Tests de sécurité automatisés](src/content/lessons/as-tests.md) | Intermédiaire | 8 h | – |
| 5 | [Chaîne d'approvisionnement et CI/CD](src/content/lessons/as-supply.md) | Avancé | 8 h | Durcir un workflow GitHub Actions |
| 6 | [Sécurité des API](src/content/lessons/as-api.md) | Avancé | 8 h | API de facturation : un client qui lit les factures des autres |

<details>
<summary><strong>Le cycle de développement sécurisé</strong> · Débutant · 6 h</summary>

Faire de la sécurité une étape de chaque sprint, pas un audit en fin de projet.

📖 **Leçon :** [src/content/lessons/as-ssdlc.md](src/content/lessons/as-ssdlc.md)

**Objectifs : à la fin, tu sais…**

- [ ] Intégrer la sécurité à chaque phase du développement (shift left)
- [ ] Évaluer et structurer une démarche avec OWASP SAMM et le NIST SSDF
- [ ] Définir des exigences de sécurité vérifiables avec l'OWASP ASVS
- [ ] Animer un réseau de security champions

**Notions clés :** Shift left et SSDLC · OWASP SAMM · NIST SSDF · OWASP ASVS · Security champions · Critères de sécurité d'une user story

**Exercice pratique :** Évalue la maturité d'un projet que tu connais avec le questionnaire OWASP SAMM, puis choisis 10 exigences ASVS de niveau 1 pour une application web et transforme-les en critères d'acceptation.

**Ressources :**

- [OWASP SAMM](https://owaspsamm.org/) · doc, gratuit
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) · doc, gratuit
- [NIST SSDF (SP 800-218)](https://csrc.nist.gov/projects/ssdf) · doc, gratuit

</details>

<details>
<summary><strong>Modélisation des menaces</strong> · Intermédiaire · 6 h</summary>

Trouver les failles de conception sur un schéma, avant d'écrire la première ligne de code.

📖 **Leçon :** [src/content/lessons/as-menaces.md](src/content/lessons/as-menaces.md)

**Objectifs : à la fin, tu sais…**

- [ ] Dessiner un diagramme de flux de données avec ses frontières de confiance
- [ ] Identifier les menaces avec STRIDE
- [ ] Prioriser les menaces et choisir les contre-mesures
- [ ] Intégrer la modélisation aux revues de conception

**Notions clés :** Les quatre questions · Diagramme de flux de données · Frontières de confiance · STRIDE · Arbres d'attaque et cas d'abus · Traitement des menaces

**Exercice pratique :** Modélise une application de prise de rendez-vous en ligne avec OWASP Threat Dragon : diagramme de flux, frontières de confiance, dix menaces STRIDE et leurs contre-mesures.

**Ressources :**

- [OWASP Threat Dragon](https://www.threatdragon.com/) · lab, gratuit
- [Threat Modeling Manifesto](https://www.threatmodelingmanifesto.org/) · doc, gratuit
- [OWASP – Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html) · doc, gratuit

</details>

<details>
<summary><strong>Code sûr et revue de code</strong> · Intermédiaire · 8 h</summary>

Reconnaître une faiblesse dans le code et savoir la corriger à la racine.

📖 **Leçon :** [src/content/lessons/as-code.md](src/content/lessons/as-code.md)

**Objectifs : à la fin, tu sais…**

- [ ] Reconnaître les faiblesses courantes du CWE Top 25 dans du code
- [ ] Appliquer les principes de codage sûr : validation, encodage, requêtes paramétrées
- [ ] Gérer correctement mots de passe, sessions et cryptographie dans le code
- [ ] Mener une revue de code orientée sécurité et rédiger ses constats

**Notions clés :** CWE Top 25 · Validation des entrées et encodage des sorties · Requêtes paramétrées · Mots de passe et sessions · Cryptographie dans le code · Erreurs et journalisation · Revue de code sécurité

**Exercice pratique :** Fais la revue de sécurité d'un petit projet open source : cinq constats rédigés avec la ligne de code, la faiblesse CWE, le risque et la correction proposée.

**Ressources :**

- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/) · doc, gratuit
- [MITRE – CWE Top 25](https://cwe.mitre.org/top25/) · doc, gratuit
- [OWASP – Secure Coding Practices](https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/) · doc, gratuit

</details>

<details>
<summary><strong>Tests de sécurité automatisés</strong> · Intermédiaire · 8 h</summary>

Outiller la chaîne de développement sans noyer les équipes sous les alertes.

📖 **Leçon :** [src/content/lessons/as-tests.md](src/content/lessons/as-tests.md)

**Objectifs : à la fin, tu sais…**

- [ ] Distinguer SAST, DAST, SCA et la détection de secrets
- [ ] Intégrer ces outils dans une chaîne CI sans bloquer les équipes
- [ ] Trier les résultats et traiter les faux positifs
- [ ] Prioriser les vulnérabilités avec CVSS, EPSS et le catalogue KEV

**Notions clés :** SAST · DAST · SCA et dépendances · Détection de secrets · Intégration en CI/CD · Triage et faux positifs · CVSS, EPSS, KEV

**Exercice pratique :** Ajoute Semgrep, une analyse des dépendances et gitleaks à la CI d'un dépôt personnel ; trie les résultats et documente un faux positif.

**Ressources :**

- [Semgrep – documentation](https://semgrep.dev/docs/) · doc, gratuit
- [ZAP](https://www.zaproxy.org/) · lab, gratuit
- [FIRST – EPSS](https://www.first.org/epss/) · doc, gratuit

</details>

<details>
<summary><strong>Chaîne d'approvisionnement et CI/CD</strong> · Avancé · 8 h</summary>

Protéger ce qui fabrique le logiciel : dépendances, pipelines et artefacts.

📖 **Leçon :** [src/content/lessons/as-supply.md](src/content/lessons/as-supply.md)

**Objectifs : à la fin, tu sais…**

- [ ] Expliquer les attaques sur les dépendances et les pipelines
- [ ] Durcir une chaîne CI/CD : permissions, secrets, actions épinglées
- [ ] Produire SBOM, signatures et provenance (SLSA)
- [ ] Organiser la mise à jour des dépendances

**Notions clés :** Attaques sur les dépendances · Sécurité des pipelines CI/CD · Secrets en CI/CD · SBOM et VEX · SLSA et provenance · Mises à jour des dépendances

**Exercice pratique :** Durcis un workflow GitHub Actions : permissions minimales, actions épinglées par empreinte, fédération OIDC au lieu de secrets, et génération d'un SBOM. Mesure le résultat avec OpenSSF Scorecard.

**Ressources :**

- [SLSA](https://slsa.dev/) · doc, gratuit
- [OpenSSF Scorecard](https://scorecard.dev/) · lab, gratuit
- [OWASP Top 10 CI/CD Security Risks](https://owasp.org/www-project-top-10-ci-cd-security-risks/) · doc, gratuit

</details>

<details>
<summary><strong>Sécurité des API</strong> · Avancé · 8 h</summary>

Les API exposent directement les données : autorisation, jetons et inventaire.

📖 **Leçon :** [src/content/lessons/as-api.md](src/content/lessons/as-api.md)

**Objectifs : à la fin, tu sais…**

- [ ] Expliquer les risques de l'OWASP API Security Top 10
- [ ] Vérifier l'autorisation au niveau de chaque objet et de chaque propriété
- [ ] Mettre en œuvre OAuth 2.0 et OpenID Connect sans les pièges courants des JWT
- [ ] Protéger et inventorier les API : passerelle, quotas, validation de schéma

**Notions clés :** OWASP API Security Top 10 · BOLA et autorisation · OAuth 2.0 et OpenID Connect · JWT · Limitation de débit · Passerelle et validation de schéma · Inventaire des API

**Exercice pratique :** Écris la spécification OpenAPI d'une petite API, active la validation de schéma et une vérification d'autorisation par objet, puis écris un test automatisé qui prouve qu'un utilisateur ne peut pas lire les données d'un autre.

**Ressources :**

- [OWASP API Security Top 10](https://owasp.org/API-Security/) · doc, gratuit
- [RFC 9700 – Bonnes pratiques de sécurité OAuth 2.0](https://datatracker.ietf.org/doc/html/rfc9700) · doc, gratuit
- [OWASP – REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html) · doc, gratuit

</details>

### Certifications conseillées · Sécurité applicative et DevSecOps

1. **Premier pas outillé** : [GitHub Advanced Security (GH-500)](https://learn.microsoft.com/credentials/certifications/github-advanced-security/) – ≈ 99 $  
   Peu chère et centrée sur des outils que beaucoup d'équipes utilisent déjà : analyse de code, secrets, dépendances.
2. **Ta cible : CSSLP** : [Certified Secure Software Lifecycle Professional (CSSLP)](https://www.isc2.org/certifications/csslp) – 599 $  
   La référence internationale du développement sécurisé. Passe l'examen tôt pour obtenir le statut Associate of ISC2, en attendant l'expérience requise.
3. **Une preuve pratique** : [Certified DevSecOps Professional (CDP)](https://www.practical-devsecops.com/certified-devsecops-professional/) – 899 $ (cours, labs et examen) · [Certified Kubernetes Security Specialist (CKS)](https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist/) – 445 $ (+ 445 $ pour la CKA prérequise)  
   Examens sur machine, appréciés des équipes techniques DevSecOps.
4. **Objectif de carrière** : [GIAC Certified Web Application Defender (GWEB)](https://www.giac.org/certification/certified-web-application-defender-gweb) – 999 $ (examen seul)  
   Souvent financée par l'employeur, avec la formation SANS associée.

## Labs interactifs

20 exercices sur des données réalistes (journaux, en-têtes, politiques, code), corrigés automatiquement dans l'application. Toutes les données sont fictives.

| Lab | Parcours | Niveau | Durée |
|---|---|---|---|
| Sous-réseaux à volonté | Fondamentaux | Débutant | 10 min |
| Force brute SSH dans auth.log | Fondamentaux | Débutant | 15 min |
| Prioriser une vulnérabilité critique | Fondamentaux | Intermédiaire | 10 min |
| En-têtes HTTP d'une application | Fondamentaux | Débutant | 10 min |
| Création d'un compte administrateur suspect | Défensif / SOC | Intermédiaire | 15 min |
| En-têtes d'un e-mail de phishing | Défensif / SOC | Débutant | 12 min |
| Chasse dans le SIEM : un administrateur qui rebondit | Défensif / SOC | Intermédiaire | 25 min |
| Repérer un beacon dans les logs proxy | Défensif / SOC | Intermédiaire | 15 min |
| Arbre de processus d'un poste infecté | Défensif / SOC | Intermédiaire | 15 min |
| Chronologie d'une compromission | Défensif / SOC | Avancé | 20 min |
| Écrire une règle YARA sans faux positif | Défensif / SOC | Avancé | 15 min |
| Analyse de risque d'une clinique | GRC – Gouvernance, risques, conformité | Intermédiaire | 15 min |
| Classer les constats d'un audit ISO 27001 | GRC – Gouvernance, risques, conformité | Intermédiaire | 15 min |
| Rançongiciel : les objectifs de reprise sont-ils tenus ? | GRC – Gouvernance, risques, conformité | Intermédiaire | 15 min |
| Audit d'une politique IAM AWS | Sécurité du cloud | Intermédiaire | 15 min |
| CloudTrail : une clé d'accès qui a fuité | Sécurité du cloud | Intermédiaire | 25 min |
| Un pod Kubernetes trop puissant | Sécurité du cloud | Avancé | 12 min |
| Revue de code : l'API de factures | Sécurité applicative et DevSecOps | Intermédiaire | 20 min |
| Durcir un workflow GitHub Actions | Sécurité applicative et DevSecOps | Avancé | 15 min |
| API de facturation : un client qui lit les factures des autres | Sécurité applicative et DevSecOps | Intermédiaire | 20 min |

## Examens blancs

Chronométrés, avec des domaines pondérés comme l'examen officiel et un score par domaine :

CompTIA Security+ · ISC2 Certified in Cybersecurity (CC) · CompTIA CySA+ · Microsoft SC-200 (Security Operations Analyst) · ISO/IEC 27001 Lead Implementer · EBIOS Risk Manager · CISSP · Microsoft SC-900 (Security, Compliance & Identity Fundamentals) · AWS Certified Security – Specialty · CCSK v5 (Certificate of Cloud Security Knowledge) · Certified Secure Software Lifecycle Professional (CSSLP)

## En chiffres

| Leçons | QCM | Questions ouvertes | Cartes de révision | Labs | Examens blancs | Certifications analysées |
|---|---|---|---|---|---|---|
| 39 | 467 | 78 | 353 | 20 | 11 | 43 |

---

Une erreur, une notion manquante, une ressource à ajouter ? Ouvre une [issue](https://github.com/excalibur90/cyberpath/issues/new/choose) ou lis le [guide de contribution](CONTRIBUTING.md). Ce contenu est sous licence [CC BY-NC-SA 4.0](LICENSE-CONTENT.md).
