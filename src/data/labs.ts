import type { Lab } from "@/lib/types";
import { extraLabs } from "./labs-extra";
import { socLabs } from "./labs-soc";

/**
 * Labs interactifs : un cas réaliste, un artefact à analyser (journal, en-têtes, configuration…)
 * et des tâches corrigées automatiquement, sans IA. Les adresses et domaines sont fictifs
 * (plages réservées à la documentation : 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24).
 */
export const labs: Lab[] = [
  {
    id: "lab-ssh-bruteforce",
    title: "Force brute SSH dans auth.log",
    moduleId: "fd-linux",
    level: "debutant",
    minutes: 15,
    summary: "Retrouver une attaque par force brute réussie dans les journaux d'un serveur Linux.",
    context:
      "Le serveur web01 a déclenché une alerte de charge anormale cette nuit. Tu as récupéré un extrait de /var/log/auth.log. Retrace ce qui s'est passé.",
    artifact: {
      title: "/var/log/auth.log (extrait)",
      content: `Oct 11 03:12:01 web01 sshd[2211]: Failed password for invalid user admin from 203.0.113.45 port 51122 ssh2
Oct 11 03:12:03 web01 sshd[2211]: Failed password for invalid user admin from 203.0.113.45 port 51122 ssh2
Oct 11 03:12:06 web01 sshd[2214]: Failed password for root from 203.0.113.45 port 51130 ssh2
Oct 11 03:12:09 web01 sshd[2214]: Failed password for root from 203.0.113.45 port 51130 ssh2
Oct 11 03:12:31 web01 sshd[2230]: Accepted publickey for alice from 192.0.2.10 port 40022 ssh2: ED25519 SHA256:3fQk9
Oct 11 03:12:44 web01 sshd[2241]: Failed password for invalid user test from 203.0.113.45 port 51188 ssh2
Oct 11 03:12:47 web01 sshd[2241]: Failed password for invalid user oracle from 203.0.113.45 port 51188 ssh2
Oct 11 03:13:15 web01 sshd[2260]: Failed password for alice from 192.0.2.10 port 40051 ssh2
Oct 11 03:13:52 web01 sshd[2271]: Failed password for deploy from 203.0.113.45 port 51240 ssh2
Oct 11 03:13:55 web01 sshd[2271]: Failed password for deploy from 203.0.113.45 port 51240 ssh2
Oct 11 03:14:20 web01 sshd[2290]: Failed password for deploy from 203.0.113.45 port 51302 ssh2
Oct 11 03:14:37 web01 sshd[2299]: Accepted password for deploy from 203.0.113.45 port 51311 ssh2
Oct 11 03:14:37 web01 sshd[2299]: pam_unix(sshd:session): session opened for user deploy(uid=1001) by (uid=0)
Oct 11 03:15:02 web01 sudo:   deploy : TTY=pts/0 ; PWD=/home/deploy ; USER=root ; COMMAND=/usr/bin/cat /etc/shadow
Oct 11 03:15:40 web01 sshd[2299]: Received disconnect from 203.0.113.45 port 51311:11: disconnected by user`,
    },
    tasks: [
      {
        id: "ip",
        prompt: "Quelle adresse IP mène l'attaque par force brute ?",
        type: "text",
        answers: ["203.0.113.45"],
        placeholder: "ex. 192.0.2.1",
        hints: ["Cherche l'adresse qui revient dans presque toutes les lignes « Failed password »."],
        explanation: "203.0.113.45 enchaîne les échecs sur plusieurs comptes (admin, root, test, oracle, deploy) : c'est une force brute, ou plus exactement une pulvérisation sur plusieurs comptes.",
      },
      {
        id: "count",
        prompt: "Combien d'échecs d'authentification proviennent de cette adresse ?",
        type: "number",
        answers: [9],
        hints: [
          "Ne compte que les lignes « Failed password » qui contiennent 203.0.113.45.",
          "En ligne de commande : grep \"Failed password\" auth.log | grep 203.0.113.45 | wc -l",
        ],
        explanation: "9 échecs. L'échec d'alice depuis 192.0.2.10 est une simple faute de frappe d'un utilisateur légitime (elle se connecte ensuite par clé).",
      },
      {
        id: "account",
        prompt: "Avec quel compte l'attaquant a-t-il fini par se connecter ?",
        type: "text",
        answers: ["deploy"],
        hints: ["Cherche une ligne « Accepted » venant de la même adresse IP."],
        explanation: "« Accepted password for deploy from 203.0.113.45 » : le mot de passe du compte deploy était faible ou déjà connu.",
      },
      {
        id: "file",
        prompt: "Quel fichier sensible l'attaquant a-t-il lu avec sudo ?",
        type: "text",
        answers: ["/etc/shadow", "shadow", "etc/shadow"],
        hints: ["Regarde la ligne « sudo » et la partie COMMAND."],
        explanation: "/etc/shadow contient les empreintes des mots de passe : l'attaquant cherche à les casser hors ligne. Le compte deploy n'aurait jamais dû avoir sudo sans restriction.",
      },
      {
        id: "mitre",
        prompt: "Quelle technique MITRE ATT&CK décrit la première phase de l'attaque ?",
        type: "choice",
        options: ["T1110 – Brute Force", "T1566 – Phishing", "T1059 – Command and Scripting Interpreter", "T1486 – Data Encrypted for Impact"],
        answers: [0],
        hints: ["Plusieurs essais de mots de passe à la suite : quelle technique ?"],
        explanation: "T1110 (Brute Force). La lecture de /etc/shadow relève ensuite de T1003.008 (vol des empreintes de mots de passe).",
      },
    ],
  },
  {
    id: "lab-windows-events",
    title: "Création d'un compte administrateur suspect",
    moduleId: "soc-logs",
    level: "intermediaire",
    minutes: 15,
    summary: "Lire une chronologie d'événements Windows et reconstituer les actions d'un attaquant.",
    context:
      "Le SIEM remonte une alerte sur le serveur de fichiers SRV-FILE01. Voici les événements de sécurité de la soirée, extraits et triés par heure.",
    artifact: {
      title: "Journal de sécurité Windows (extrait, heures UTC)",
      content: `Heure                EventID  Compte          Détails
2026-10-10 22:41:07  4625     administrateur  Type 10 · source 198.51.100.23 · mot de passe incorrect
2026-10-10 22:41:09  4625     administrateur  Type 10 · source 198.51.100.23 · mot de passe incorrect
2026-10-10 22:41:12  4625     administrateur  Type 10 · source 198.51.100.23 · mot de passe incorrect
2026-10-10 22:43:55  4624     helpdesk        Type 10 · source 198.51.100.23
2026-10-10 22:45:30  4688     helpdesk        Processus : C:\\Windows\\System32\\net.exe · ligne : net user svc_backup2 P@ssw0rd! /add
2026-10-10 22:45:31  4720     helpdesk        Compte créé : svc_backup2
2026-10-10 22:45:58  4732     helpdesk        svc_backup2 ajouté au groupe local Administrateurs
2026-10-10 22:52:14  4624     svc_backup2     Type 10 · source 198.51.100.23
2026-10-10 23:05:02  1102     svc_backup2     Journal de sécurité effacé`,
    },
    tasks: [
      {
        id: "created",
        prompt: "Quel compte l'attaquant a-t-il créé ?",
        type: "text",
        answers: ["svc_backup2"],
        hints: ["L'Event ID 4720 signale la création d'un compte."],
        explanation: "svc_backup2 : un nom qui imite un compte de service pour passer inaperçu. C'est un mécanisme de persistance (T1136).",
      },
      {
        id: "type10",
        prompt: "Que signifie le type de connexion 10 ?",
        type: "choice",
        options: ["Une connexion Bureau à distance (RDP)", "Une connexion locale au clavier", "Un accès réseau à un dossier partagé (SMB)", "Une connexion de service Windows"],
        answers: [0],
        hints: ["Type 2 = interactif local, type 3 = réseau, type 5 = service…"],
        explanation: "Type 10 = RemoteInteractive, c'est-à-dire RDP. Un RDP exposé sur Internet est une porte d'entrée classique.",
      },
      {
        id: "first",
        prompt: "Avec quel compte l'attaquant s'est-il connecté avec succès en premier ?",
        type: "choice",
        options: ["helpdesk", "administrateur", "svc_backup2", "SYSTEM"],
        answers: [0],
        hints: ["Cherche le premier Event ID 4624 depuis 198.51.100.23."],
        explanation: "Les essais sur « administrateur » échouent, puis « helpdesk » réussit : son mot de passe est probablement faible ou réutilisé.",
      },
      {
        id: "clear",
        prompt: "Quel Event ID montre que l'attaquant a tenté d'effacer ses traces ?",
        type: "number",
        answers: [1102],
        hints: ["C'est le dernier événement de la liste."],
        explanation: "1102 = journal de sécurité effacé. Il doit toujours déclencher une alerte critique, car un administrateur légitime ne le fait presque jamais.",
      },
      {
        id: "remediation",
        prompt: "Quelles actions de remédiation sont prioritaires ? (plusieurs réponses)",
        type: "multi",
        options: [
          "Désactiver svc_backup2 et le retirer des administrateurs",
          "Réinitialiser le mot de passe de helpdesk et chercher la cause",
          "Bloquer 198.51.100.23 et fermer l'accès RDP depuis Internet",
          "Redémarrer le serveur pour purger la mémoire de l'attaquant",
        ],
        answers: [0, 1, 2],
        hints: ["Une des propositions détruirait des preuves utiles à l'investigation."],
        explanation: "On coupe l'accès et la persistance, sans redémarrer : la mémoire vive contient des traces précieuses (processus, connexions) à acquérir d'abord.",
      },
    ],
  },
  {
    id: "lab-phishing-headers",
    title: "En-têtes d'un e-mail de phishing",
    moduleId: "soc-phishing",
    level: "debutant",
    minutes: 12,
    summary: "Démasquer une usurpation d'identité à partir des en-têtes SMTP.",
    context: "La comptabilité te transfère un e-mail « Microsoft 365 » qui demande de régulariser un paiement. Voici ses en-têtes.",
    artifact: {
      title: "En-têtes du message",
      content: `Return-Path: <billing@micros0ft-support.com>
Received: from mail.micros0ft-support.com (mail.micros0ft-support.com [198.51.100.77])
        by mx.entreprise.fr with ESMTPS id 4XyZ12; Fri, 10 Oct 2026 08:14:22 +0200
Authentication-Results: mx.entreprise.fr;
       spf=pass smtp.mailfrom=micros0ft-support.com;
       dkim=none;
       dmarc=fail (p=REJECT) header.from=microsoft.com
From: "Microsoft 365" <no-reply@microsoft.com>
Reply-To: "Support facturation" <facturation.m365@gmail.com>
To: compta@entreprise.fr
Subject: Action requise : votre abonnement sera suspendu sous 24 h
Date: Fri, 10 Oct 2026 08:14:19 +0200
Message-ID: <a81f3c@mail.micros0ft-support.com>
X-Mailer: PHPMailer 6.8.0`,
    },
    tasks: [
      {
        id: "domain",
        prompt: "Depuis quel domaine le message a-t-il réellement été envoyé (enveloppe SMTP) ?",
        type: "text",
        answers: ["micros0ft-support.com"],
        hints: ["Regarde le Return-Path et le serveur dans « Received »."],
        explanation: "micros0ft-support.com, avec un zéro à la place du « o » : un domaine de typosquatting contrôlé par l'attaquant.",
      },
      {
        id: "spf",
        prompt: "Pourquoi SPF est-il « pass » alors qu'il s'agit d'une usurpation ?",
        type: "choice",
        options: [
          "SPF vérifie le domaine de l'enveloppe, celui de l'attaquant",
          "Le serveur figure dans l'enregistrement SPF de Microsoft",
          "L'absence de DKIM fait passer SPF en « pass » par défaut",
          "SPF passe toujours quand le message arrive chiffré en TLS",
        ],
        answers: [0],
        hints: ["Quel domaine est indiqué dans smtp.mailfrom ?"],
        explanation: "SPF valide le domaine de l'enveloppe (smtp.mailfrom = micros0ft-support.com), que l'attaquant contrôle, et non celui affiché dans From. SPF seul ne protège donc pas le nom affiché à l'utilisateur.",
      },
      {
        id: "dmarc",
        prompt: "Que révèle « dmarc=fail » ?",
        type: "choice",
        options: [
          "Le From (microsoft.com) n'est aligné ni avec SPF ni avec DKIM",
          "Microsoft n'a publié aucune politique DMARC pour son domaine",
          "La signature DKIM est présente, mais le message a été modifié",
          "Le message a été rejeté et n'a pas atteint la boîte de réception",
        ],
        answers: [0],
        hints: ["DMARC vérifie l'alignement entre le From visible et les domaines authentifiés."],
        explanation: "DMARC exige qu'un domaine authentifié (SPF ou DKIM) soit aligné avec le From visible. Avec p=REJECT, la passerelle aurait dû rejeter ce message : c'est aussi un point de configuration à remonter.",
      },
      {
        id: "replyto",
        prompt: "À quelle adresse iraient les réponses de la victime ?",
        type: "text",
        answers: ["facturation.m365@gmail.com"],
        hints: ["Cherche l'en-tête Reply-To."],
        explanation: "Le Reply-To redirige les réponses vers une boîte Gmail : technique classique de fraude au paiement (BEC).",
      },
      {
        id: "clues",
        prompt: "Quels autres indices de phishing vois-tu ? (plusieurs réponses)",
        type: "multi",
        options: ["L'urgence (suspension sous 24 h)", "Le X-Mailer PHPMailer, inhabituel pour Microsoft 365", "Le Reply-To vers une adresse Gmail", "Un en-tête Date indiquant l'heure d'envoi"],
        answers: [0, 1, 2],
        hints: ["Un seul de ces éléments est parfaitement normal."],
        explanation: "Urgence, outil d'envoi de masse et Reply-To externe sont des signaux forts. L'en-tête Date est présent dans tout e-mail.",
      },
    ],
  },
  {
    id: "lab-subnet",
    title: "Sous-réseaux à volonté",
    moduleId: "fd-reseau",
    level: "debutant",
    minutes: 10,
    summary: "Calculer adresses réseau, broadcast et nombre d'hôtes. Une nouvelle série à chaque fois.",
    context: "Exercice régénérable : entraîne-toi jusqu'à faire ces calculs de tête.",
    artifact: { title: "", content: "" },
    tasks: [],
    generated: true,
  },
  {
    id: "lab-beaconing",
    title: "Repérer un beacon dans les logs proxy",
    moduleId: "soc-reseau",
    level: "intermediaire",
    minutes: 15,
    summary: "Distinguer une communication de commande et contrôle du trafic web normal.",
    context: "Un indicateur de menace évoque un implant qui contacte son serveur à intervalle fixe. Voici quelques minutes de logs du proxy de l'entreprise.",
    artifact: {
      title: "Journal du proxy (extrait)",
      content: `horodatage           client     méthode  hôte                    octets
2026-10-09 10:00:03  10.0.4.21  GET      www.lemonde.fr          48211
2026-10-09 10:00:14  10.0.4.37  POST     cdn-update-check.net      312
2026-10-09 10:01:02  10.0.4.21  GET      fonts.gstatic.com       15433
2026-10-09 10:01:14  10.0.4.37  POST     cdn-update-check.net      309
2026-10-09 10:01:40  10.0.4.52  GET      teams.microsoft.com      2290
2026-10-09 10:02:14  10.0.4.37  POST     cdn-update-check.net      315
2026-10-09 10:02:51  10.0.4.21  GET      www.lemonde.fr          51022
2026-10-09 10:03:14  10.0.4.37  POST     cdn-update-check.net      311
2026-10-09 10:03:33  10.0.4.52  GET      outlook.office.com       7781
2026-10-09 10:04:14  10.0.4.37  POST     cdn-update-check.net      308
2026-10-09 10:05:14  10.0.4.37  POST     cdn-update-check.net      314
2026-10-09 10:05:20  10.0.4.21  GET      www.google.com           3301
2026-10-09 10:06:14  10.0.4.37  POST     cdn-update-check.net      312`,
    },
    tasks: [
      {
        id: "host",
        prompt: "Quel poste présente un comportement de beaconing ?",
        type: "text",
        answers: ["10.0.4.37"],
        hints: ["Cherche des connexions qui reviennent à intervalle régulier."],
        explanation: "10.0.4.37 contacte le même hôte toutes les minutes, à la seconde près.",
      },
      {
        id: "domain",
        prompt: "Vers quel domaine ?",
        type: "text",
        answers: ["cdn-update-check.net"],
        hints: ["Le nom imite un service de mise à jour légitime."],
        explanation: "cdn-update-check.net : les attaquants choisissent des noms anodins. À vérifier en réputation (VirusTotal, CTI interne).",
      },
      {
        id: "interval",
        prompt: "Quel est l'intervalle entre deux connexions, en secondes ?",
        type: "number",
        answers: [60],
        hints: ["Compare 10:00:14, 10:01:14, 10:02:14…"],
        explanation: "60 secondes exactement. Les implants réels ajoutent souvent une variation aléatoire (« jitter ») pour brouiller ce signal.",
      },
      {
        id: "size",
        prompt: "Pourquoi la taille quasi constante (~310 octets) est-elle un indice ?",
        type: "choice",
        options: [
          "Un implant qui demande ses ordres renvoie la même requête",
          "C'est la taille habituelle d'une requête de navigation web",
          "Une taille fixe prouve à elle seule l'usage d'un tunnel DNS",
          "Cela correspond au téléchargement d'une mise à jour Windows",
        ],
        answers: [0],
        hints: ["Compare avec les tailles des requêtes de navigation."],
        explanation: "Des requêtes POST petites, régulières et identiques ressemblent à un « check-in » d'implant, pas à de la navigation humaine.",
      },
      {
        id: "next",
        prompt: "Quelle est la meilleure prochaine étape ?",
        type: "choice",
        options: [
          "Identifier le processus à l'origine des connexions (EDR, Sysmon 3)",
          "Bloquer le domaine au proxy et clore l'incident sans autre analyse",
          "Désactiver le compte de l'utilisateur et réinstaller le poste",
          "Ignorer : le nom du domaine contient « update », c'est légitime",
        ],
        answers: [0],
        hints: ["Il faut relier la connexion réseau à un programme précis."],
        explanation: "Le lien connexion → processus (Sysmon ID 3, télémétrie EDR) confirme l'infection et oriente l'investigation ; on isole ensuite le poste si c'est confirmé. Bloquer ou réinstaller sans comprendre fait perdre des preuves.",
      },
    ],
  },
  {
    id: "lab-iam-policy",
    title: "Audit d'une politique IAM AWS",
    moduleId: "cl-iam",
    level: "intermediaire",
    minutes: 15,
    summary: "Trouver l'élévation de privilèges cachée dans une politique IAM.",
    context: "Cette politique est attachée au compte d'un développeur. Ton RSSI te demande si elle respecte le moindre privilège.",
    artifact: {
      title: "politique-dev.json",
      content: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "LectureRapports",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:ListBucket"],
      "Resource": ["arn:aws:s3:::rapports-compta", "arn:aws:s3:::rapports-compta/*"]
    },
    {
      "Sid": "GestionInstances",
      "Effect": "Allow",
      "Action": ["ec2:RunInstances", "iam:PassRole"],
      "Resource": "*"
    },
    {
      "Sid": "Tout",
      "Effect": "Allow",
      "Action": "s3:*",
      "Resource": "*"
    },
    {
      "Sid": "ProtectionLogs",
      "Effect": "Deny",
      "Action": ["cloudtrail:StopLogging", "cloudtrail:DeleteTrail"],
      "Resource": "*"
    }
  ]
}`,
    },
    tasks: [
      {
        id: "escalation",
        prompt: "Quel bloc permet une élévation de privilèges ?",
        type: "choice",
        options: [
          "GestionInstances : iam:PassRole sur tous les rôles",
          "Tout : s3:* sur toutes les ressources du compte",
          "LectureRapports : lecture du bucket rapports-compta",
          "ProtectionLogs : Deny sur l'arrêt de CloudTrail",
        ],
        answers: [0],
        hints: ["Quelle action permet de « confier » un rôle à une ressource ?"],
        explanation: "Avec iam:PassRole sur « * » et ec2:RunInstances, on démarre une instance dotée de n'importe quel rôle, même administrateur, puis on utilise ses identifiants. s3:* est trop large, mais ne donne aucun droit IAM.",
      },
      {
        id: "useless",
        prompt: "Quel bloc rend inutile la restriction du premier ?",
        type: "choice",
        options: ["Tout : s3:* sur toutes les ressources", "ProtectionLogs : Deny sur CloudTrail", "GestionInstances : iam:PassRole sur « * »", "Aucun : chaque bloc reste indépendant"],
        answers: [0],
        hints: ["Les autorisations s'additionnent."],
        explanation: "s3:* sur « * » donne lecture, écriture et suppression sur tous les buckets : la restriction au bucket rapports-compta ne sert plus à rien.",
      },
      {
        id: "deny",
        prompt: "Ce développeur peut-il arrêter CloudTrail ?",
        type: "choice",
        options: ["Non : un Deny explicite l'emporte toujours", "Oui : les Allow du compte sont plus nombreux", "Oui, si une autre politique attachée l'autorise", "Cela dépend de la région où tourne CloudTrail"],
        answers: [0],
        hints: ["Rappelle-toi l'ordre d'évaluation des politiques IAM."],
        explanation: "Dans l'évaluation IAM, un Deny explicite l'emporte sur tout Allow, quelle que soit la politique qui l'accorde.",
      },
      {
        id: "fix",
        prompt: "Comment corriger le bloc GestionInstances ?",
        type: "choice",
        options: [
          "Limiter iam:PassRole à l'ARN d'un seul rôle, pour EC2",
          "Ajouter un Deny sur ec2:RunInstances pour tous les rôles",
          "Limiter ec2:RunInstances à une seule région autorisée",
          "Exiger le MFA pour iam:PassRole sur « * »",
        ],
        answers: [0],
        hints: ["Moindre privilège : quelles ressources exactement ?"],
        explanation: "On restreint la ressource du PassRole à l'ARN d'un rôle précis et, par la condition iam:PassedToService = ec2.amazonaws.com, au service qui peut le recevoir. Le MFA ou une restriction de région ne limitent pas le rôle transmis, et un Deny global casserait l'usage légitime.",
      },
    ],
  },
  {
    id: "lab-k8s-pod",
    title: "Un pod Kubernetes trop puissant",
    moduleId: "cl-conteneurs",
    level: "avance",
    minutes: 12,
    summary: "Repérer les réglages qui permettent de s'échapper d'un conteneur.",
    context: "Une équipe veut déployer cet « outil de diagnostic » en production. Tu fais la revue de sécurité du manifeste.",
    artifact: {
      title: "outil-diag.yaml",
      content: `apiVersion: v1
kind: Pod
metadata:
  name: outil-diag
  namespace: production
spec:
  hostPID: true
  containers:
    - name: diag
      image: registry.example.com/outils/diag:latest
      securityContext:
        privileged: true
        runAsUser: 0
      volumeMounts:
        - name: racine-hote
          mountPath: /host
  volumes:
    - name: racine-hote
      hostPath:
        path: /`,
    },
    tasks: [
      {
        id: "risky",
        prompt: "Quels réglages sont dangereux ? (plusieurs réponses)",
        type: "multi",
        options: ["privileged: true", "hostPath / monté dans /host", "hostPID: true", "runAsUser: 0", "namespace: production"],
        answers: [0, 1, 2, 3],
        hints: ["Un seul élément est un simple choix d'organisation."],
        explanation: "Conteneur privilégié, système de fichiers de l'hôte monté, processus de l'hôte visibles, exécution en root : l'isolation est quasiment nulle.",
      },
      {
        id: "escape",
        prompt: "Quel réglage donne le plus directement le contrôle du nœud ?",
        type: "choice",
        options: ["Le montage hostPath de « / » dans /host", "hostPID: true, qui montre les processus de l'hôte", "runAsUser: 0, qui fait tourner le conteneur en root", "L'étiquette :latest de l'image utilisée"],
        answers: [0],
        hints: ["Avec un accès en écriture à « / » de l'hôte, que peut-on modifier ?"],
        explanation: "Avec / de l'hôte monté en écriture (et root), on peut modifier les binaires, la crontab ou les clés SSH du nœud : la sortie du conteneur est immédiate.",
      },
      {
        id: "pss",
        prompt: "Quel niveau des Pod Security Standards refuserait ce pod ?",
        type: "choice",
        options: ["Baseline, et donc aussi Restricted", "Restricted seulement, pas Baseline", "Privileged, le plus strict des trois", "Aucun : il faut une NetworkPolicy"],
        answers: [0],
        hints: ["Le niveau Baseline interdit déjà les conteneurs privilégiés et les hostPath."],
        explanation: "Baseline bloque privileged, hostPID et hostPath ; Restricted, plus strict, ajoute notamment l'interdiction de tourner en root. Privileged est le niveau sans aucune restriction.",
      },
      {
        id: "latest",
        prompt: "Pourquoi éviter l'étiquette :latest ?",
        type: "choice",
        options: [
          "L'image peut changer sans contrôle entre deux déploiements",
          "Kubernetes refuse ce tag dans les namespaces de production",
          "Elle désactive la vérification de signature des images",
          "Elle fait tourner le conteneur en root par défaut",
        ],
        answers: [0],
        hints: ["Pense à la traçabilité et à la chaîne d'approvisionnement."],
        explanation: "Il faut épingler une version ou, mieux, un condensé (@sha256:…) d'une image analysée et signée.",
      },
    ],
  },
  {
    id: "lab-ebios-clinique",
    title: "Analyse de risque d'une clinique",
    moduleId: "grc-risques",
    level: "intermediaire",
    minutes: 15,
    summary: "Appliquer le vocabulaire et le raisonnement d'EBIOS RM à un cas concret.",
    context: "Tu accompagnes une clinique dans son analyse de risques. Voici la fiche du scénario étudié.",
    artifact: {
      title: "Fiche de scénario",
      content: `Clinique Saint-Exemple : 220 salariés, dossiers patients informatisés.
Valeurs métier : prise en charge des patients ; facturation ; dossier patient.
Biens supports : serveur DPI (dossier patient informatisé), messagerie, prestataire d'infogérance.
Scénario : un groupe cybercriminel chiffre le serveur DPI pour obtenir une rançon.
Évaluation : gravité 4 (vies mises en danger) ; vraisemblance 3 (attaques fréquentes dans le secteur).
Matrice : niveau = gravité × vraisemblance. 9 et plus : inacceptable · 4 à 8 : à traiter · 3 et moins : acceptable.
Mesure A : sauvegardes hors ligne testées et segmentation du réseau, vraisemblance ramenée à 2.
Mesure B : souscription d'une cyber-assurance.`,
    },
    tasks: [
      {
        id: "valeur",
        prompt: "Quelle valeur métier est menacée par ce scénario ?",
        type: "choice",
        options: ["La prise en charge des patients", "Le serveur DPI qui héberge les dossiers", "Le prestataire d'infogérance de la clinique", "La messagerie utilisée par les soignants"],
        answers: [0],
        hints: ["Une valeur métier est une mission ou une information, pas un équipement."],
        explanation: "Le serveur DPI, la messagerie et le prestataire sont des biens supports. La valeur métier, c'est ce que l'organisation doit accomplir : soigner les patients.",
      },
      {
        id: "couple",
        prompt: "Quel est le couple source de risque / objectif visé ?",
        type: "choice",
        options: ["Groupe cybercriminel / gain financier par rançon", "Groupe cybercriminel / serveur DPI de la clinique", "Prestataire d'infogérance / accès aux dossiers patients", "Cyber-assurance / remboursement de la rançon versée"],
        answers: [0],
        hints: ["Qui attaque, et pour obtenir quoi ?"],
        explanation: "Une source de risque (qui) et l'objectif qu'elle vise (pour obtenir quoi) : le serveur DPI n'est que le moyen. C'est le résultat de l'atelier 2 d'EBIOS RM.",
      },
      {
        id: "initial",
        prompt: "Quel est le niveau de risque initial ?",
        type: "number",
        answers: [12],
        hints: ["Niveau = gravité × vraisemblance."],
        explanation: "4 × 3 = 12.",
      },
      {
        id: "acceptable",
        prompt: "Ce niveau est-il acceptable ?",
        type: "choice",
        options: ["Non : inacceptable (9 et plus)", "Oui : acceptable (3 et moins)", "Non, mais à traiter (4 à 8)", "Impossible à dire sans la mesure A"],
        answers: [0],
        hints: ["Reporte 12 dans l'échelle de la matrice."],
        explanation: "12 dépasse le seuil de 9 : la direction ne peut pas l'accepter en l'état.",
      },
      {
        id: "residuel",
        prompt: "Quel est le niveau résiduel après la mesure A ?",
        type: "number",
        answers: [8],
        hints: ["La gravité ne change pas, seule la vraisemblance baisse."],
        explanation: "4 × 2 = 8 : le risque reste « à traiter », mais n'est plus inacceptable. Il faudra le suivre et éventuellement le réduire encore.",
      },
      {
        id: "assurance",
        prompt: "À quelle option de traitement correspond la mesure B ?",
        type: "choice",
        options: ["Transfert du risque", "Réduction du risque", "Évitement du risque", "Acceptation du risque"],
        answers: [0],
        hints: ["L'assurance agit-elle sur la probabilité de l'attaque ?"],
        explanation: "L'assurance transfère (partage) une partie de l'impact financier. Elle ne réduit ni la vraisemblance ni la mise en danger des patients.",
      },
    ],
  },
  {
    id: "lab-http-headers",
    title: "En-têtes HTTP d'une application",
    moduleId: "fd-web",
    level: "debutant",
    minutes: 10,
    summary: "Repérer les protections manquantes dans une réponse HTTP.",
    context: "Tu fais un premier audit d'une application interne. Voici la réponse du serveur à la page de connexion.",
    artifact: {
      title: "Réponse HTTP",
      content: `HTTP/1.1 200 OK
Server: nginx/1.18.0
Content-Type: text/html; charset=UTF-8
Set-Cookie: session=8f3a9c1e7b; Path=/
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Powered-By: PHP/7.4.3
Cache-Control: no-store`,
    },
    tasks: [
      {
        id: "cookie",
        prompt: "Quels attributs manquent au cookie de session ? (plusieurs réponses)",
        type: "multi",
        options: ["HttpOnly", "Secure", "SameSite", "Max-Age"],
        answers: [0, 1, 2],
        hints: ["Un de ces attributs ne relève pas de la sécurité."],
        explanation: "HttpOnly empêche la lecture en JavaScript (XSS), Secure impose HTTPS, SameSite limite le CSRF. Max-Age règle seulement la durée de vie.",
      },
      {
        id: "clickjacking",
        prompt: "Quel en-tête manquant protège contre le clickjacking ?",
        type: "choice",
        options: ["Content-Security-Policy: frame-ancestors", "X-Content-Type-Options: nosniff", "Permissions-Policy: camera=(), microphone=()", "Cross-Origin-Resource-Policy: same-origin"],
        answers: [0],
        hints: ["Le clickjacking consiste à afficher la page dans un cadre invisible."],
        explanation: "frame-ancestors 'none' (ou X-Frame-Options: DENY) interdit l'affichage de la page dans une iframe d'un autre site.",
      },
      {
        id: "leaks",
        prompt: "Quelles informations divulguées aident un attaquant ? (plusieurs réponses)",
        type: "multi",
        options: ["Server: nginx/1.18.0", "X-Powered-By: PHP/7.4.3", "Cache-Control: no-store", "Content-Type: text/html"],
        answers: [0, 1],
        hints: ["Quels en-têtes révèlent des versions précises de logiciels ?"],
        explanation: "Les versions exactes aident à cibler des vulnérabilités connues. PHP 7.4 n'est d'ailleurs plus maintenu depuis fin 2022.",
      },
      {
        id: "hsts",
        prompt: "L'en-tête HSTS est-il correctement configuré ?",
        type: "choice",
        options: ["Oui : max-age d'un an, sous-domaines inclus", "Non : max-age=0 est la valeur recommandée", "Non : il doit aussi être envoyé en HTTP simple", "Non : includeSubDomains désactive la protection"],
        answers: [0],
        hints: ["max-age est exprimé en secondes."],
        explanation: "31 536 000 secondes = un an. Le navigateur refusera toute connexion non chiffrée au site et à ses sous-domaines. max-age=0 désactiverait HSTS, et un en-tête HSTS reçu en HTTP simple est ignoré.",
      },
    ],
  },
  {
    id: "lab-cvss-triage",
    title: "Prioriser une vulnérabilité critique",
    moduleId: "fd-veille",
    level: "intermediaire",
    minutes: 10,
    summary: "Lire un vecteur CVSS, croiser avec l'EPSS et le catalogue KEV, et décider.",
    context: "Ta veille remonte une vulnérabilité sur la passerelle VPN de l'entreprise. Décide de la réponse à apporter.",
    artifact: {
      title: "Fiche de vulnérabilité (fictive)",
      content: `CVE-2026-00000 (fictive pour l'exercice) : passerelle VPN « SecureGate », versions 9.2 à 9.4
Vecteur CVSS 3.1 : AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H → score de base 9.8 (critique)
EPSS : 0,94 (94 % de probabilité d'exploitation sous 30 jours)
Catalogue KEV de la CISA : ajoutée hier (exploitation active confirmée)
Ton parc : 2 passerelles SecureGate 9.3 exposées sur Internet, 1 passerelle 9.1 en interne
Correctif de l'éditeur disponible : 9.4.1`,
    },
    tasks: [
      {
        id: "av",
        prompt: "Que signifie AV:N ?",
        type: "choice",
        options: ["Exploitable à distance, par le réseau", "Nécessite un accès physique", "Nécessite un accès local", "Nécessite d'être sur le même réseau local"],
        answers: [0],
        hints: ["AV = Attack Vector."],
        explanation: "N = Network : l'attaque se fait à distance. Les autres valeurs sont A (adjacent), L (local) et P (physique).",
      },
      {
        id: "prui",
        prompt: "Que signifie PR:N/UI:N ?",
        type: "choice",
        options: ["Ni privilège ni action d'un utilisateur ne sont requis", "Des privilèges administrateur sont requis sur la cible", "L'utilisateur doit cliquer, mais aucun compte n'est requis", "Un compte standard suffit, sans action de l'utilisateur"],
        answers: [0],
        hints: ["PR = Privileges Required, UI = User Interaction."],
        explanation: "Un attaquant anonyme peut exploiter la faille sans aide : c'est le pire cas.",
      },
      {
        id: "count",
        prompt: "Combien d'équipements sont à corriger en urgence ?",
        type: "number",
        answers: [2],
        hints: ["Vérifie quelles versions sont touchées."],
        explanation: "Les 2 passerelles 9.3 sont dans la plage vulnérable et exposées. La 9.1 n'est pas concernée, mais elle doit rester dans ton inventaire.",
      },
      {
        id: "priority",
        prompt: "Quelle priorité donner ?",
        type: "choice",
        options: [
          "Immédiate : correctif sous 48 h, puis chasse aux intrusions",
          "Normale : à la prochaine fenêtre de maintenance mensuelle",
          "Haute, mais seulement après une alerte du SOC sur le VPN",
          "Immédiate pour la passerelle 9.1 interne, la plus ancienne",
        ],
        answers: [0],
        hints: ["CVSS critique, EPSS élevé, présence dans le KEV : que disent ces trois signaux ensemble ?"],
        explanation: "Les trois signaux convergent : gravité maximale, exploitation très probable et déjà confirmée sur un équipement exposé. Correctif ou contournement sous 24 à 48 h, puis recherche de compromission. La 9.1 n'est pas dans la plage vulnérable.",
      },
      {
        id: "after",
        prompt: "Une fois le correctif appliqué, que reste-t-il à faire ?",
        type: "choice",
        options: ["Chercher des traces de compromission antérieure", "Rien : le correctif suffit à fermer l'incident", "Redémarrer les passerelles pour vider leur mémoire", "Réinitialiser tous les postes connectés au VPN"],
        answers: [0],
        hints: ["L'exploitation était active avant le correctif."],
        explanation: "Le correctif ferme la porte, mais un attaquant a pu entrer avant : journaux de la passerelle, comptes créés, webshells…",
      },
    ],
  },
  ...socLabs,
  ...extraLabs,
];

export const getLab = (id: string) => labs.find((l) => l.id === id);
export const labsForModule = (moduleId: string) => labs.filter((l) => l.moduleId === moduleId);
