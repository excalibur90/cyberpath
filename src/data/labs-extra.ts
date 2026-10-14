import type { Row } from "@/lib/minispl";
import type { Lab } from "@/lib/types";

/**
 * Labs des parcours Cloud, AppSec et GRC. Noms, adresses (plages de documentation), clés et comptes sont fictifs.
 */

// ───────────── Cloud : une clé d'accès qui a fuité ─────────────

const ct = (
  eventTime: string,
  eventName: string,
  userName: string,
  sourceIPAddress: string,
  userAgent: string,
  awsRegion: string,
  extra: Partial<Record<"errorCode" | "target" | "eventSource", string>> = {},
): Row => ({ eventTime, eventName, userName, sourceIPAddress, userAgent, awsRegion, ...extra });

const CLI = "aws-cli/2.15.0";
const SDK = "aws-sdk-js/3.600.0";
const WEB = "console.amazonaws.com";
const BOTO = "Boto3/1.34.0 Python/3.12";
const OFFICE = "203.0.113.10";
const RUNNER = "192.0.2.50";
const BAD = "198.51.100.23";

const cloudtrail: Row[] = [
  ct("2026-10-13 09:05:12", "ConsoleLogin", "admin-paul", OFFICE, WEB, "eu-west-3"),
  ct("2026-10-13 09:12:40", "DescribeInstances", "dev-julie", OFFICE, CLI, "eu-west-3"),
  ct("2026-10-13 09:30:02", "PutObject", "ci-deploy", RUNNER, SDK, "eu-west-3", { target: "site-statique" }),
  ct("2026-10-13 10:01:55", "GetObject", "dev-julie", OFFICE, CLI, "eu-west-3", { target: "rapports-compta" }),
  ct("2026-10-13 11:20:33", "UpdateFunctionCode", "ci-deploy", RUNNER, SDK, "eu-west-3", { target: "api-commandes" }),
  ct("2026-10-13 14:02:10", "DescribeInstances", "admin-paul", OFFICE, WEB, "eu-west-3"),
  ct("2026-10-13 14:20:41", "ListUsers", "dev-julie", OFFICE, CLI, "us-east-1", { errorCode: "AccessDenied" }),
  ct("2026-10-13 16:45:00", "PutObject", "ci-deploy", RUNNER, SDK, "eu-west-3", { target: "site-statique" }),
  ct("2026-10-13 17:30:12", "GetObject", "dev-julie", OFFICE, CLI, "eu-west-3", { target: "rapports-compta" }),
  // Nuit du 13 au 14 : la clé de dev-julie, publiée par erreur dans un dépôt GitHub public, est utilisée ailleurs.
  ct("2026-10-14 02:47:10", "GetCallerIdentity", "dev-julie", BAD, BOTO, "us-east-1"),
  ct("2026-10-14 02:47:31", "ListUsers", "dev-julie", BAD, BOTO, "us-east-1", { errorCode: "AccessDenied" }),
  ct("2026-10-14 02:47:33", "ListRoles", "dev-julie", BAD, BOTO, "us-east-1", { errorCode: "AccessDenied" }),
  ct("2026-10-14 02:47:36", "GetAccountAuthorizationDetails", "dev-julie", BAD, BOTO, "us-east-1", { errorCode: "AccessDenied" }),
  ct("2026-10-14 02:47:40", "ListSecrets", "dev-julie", BAD, BOTO, "eu-west-3", { errorCode: "AccessDenied" }),
  ct("2026-10-14 02:47:44", "DescribeDBInstances", "dev-julie", BAD, BOTO, "eu-west-3", { errorCode: "AccessDenied" }),
  ct("2026-10-14 02:47:52", "ListKeys", "dev-julie", BAD, BOTO, "eu-west-3", { errorCode: "AccessDenied" }),
  ct("2026-10-14 02:48:02", "ListBuckets", "dev-julie", BAD, BOTO, "us-east-1"),
  ct("2026-10-14 02:49:15", "CreateAccessKey", "dev-julie", BAD, BOTO, "us-east-1", { target: "admin-backup" }),
  ct("2026-10-14 02:50:05", "GetCallerIdentity", "admin-backup", BAD, BOTO, "us-east-1"),
  ct("2026-10-14 02:50:40", "StopLogging", "admin-backup", BAD, BOTO, "eu-west-3", { target: "trail-compte-prod" }),
  ct("2026-10-14 02:52:10", "RunInstances", "admin-backup", BAD, BOTO, "ap-southeast-1", { target: "p3.8xlarge" }),
  ct("2026-10-14 02:52:31", "RunInstances", "admin-backup", BAD, BOTO, "ap-southeast-1", { target: "p3.8xlarge" }),
  ct("2026-10-14 02:53:02", "RunInstances", "admin-backup", BAD, BOTO, "sa-east-1", { target: "p3.8xlarge" }),
  ct("2026-10-14 02:55:00", "CreateUser", "admin-backup", BAD, BOTO, "us-east-1", { target: "support-ops" }),
  ct("2026-10-14 02:55:20", "AttachUserPolicy", "admin-backup", BAD, BOTO, "us-east-1", { target: "support-ops" }),
  ct("2026-10-14 02:55:41", "CreateAccessKey", "admin-backup", BAD, BOTO, "us-east-1", { target: "support-ops" }),
  ct("2026-10-14 09:01:30", "DescribeInstances", "dev-julie", OFFICE, CLI, "eu-west-3"),
  ct("2026-10-14 09:10:02", "PutObject", "ci-deploy", RUNNER, SDK, "eu-west-3", { target: "site-statique" }),
  ct("2026-10-14 09:15:47", "ConsoleLogin", "admin-paul", OFFICE, WEB, "eu-west-3"),
];

const cloudtrailLab: Lab = {
  id: "lab-cloudtrail-key",
  title: "CloudTrail : une clé d'accès qui a fuité",
  moduleId: "cl-detection",
  level: "intermediaire",
  minutes: 25,
  summary: "Retracer l'usage d'une clé volée dans CloudTrail : exploration des droits, persistance, minage, puis endiguement.",
  context:
    "Le 14/10/2026 à 9 h, la facture du compte AWS de production affiche déjà 140 $ pour la nuit. GuardDuty signale des instances qui contactent des pools de minage. Les journaux viennent du trail d'organisation, stocké dans le compte de sécurité. Écris tes requêtes (Ctrl+Entrée pour exécuter), puis vérifie.",
  artifact: {
    title: "Index disponible",
    content: `Index : cloudtrail · événements des 13 et 14/10/2026 (heures UTC) · ${cloudtrail.length} événements
Champs : eventTime, eventName, userName, sourceIPAddress, userAgent,
         awsRegion, errorCode, target

Repères
  ${OFFICE}   sortie Internet des bureaux
  ${RUNNER}     exécuteur de la chaîne CI/CD
  eu-west-3      seule région utilisée par l'entreprise (Paris)
  dev-julie      développeuse ; admin-backup : compte technique des sauvegardes, très privilégié

Syntaxe disponible (sous-ensemble de SPL)
  index=cloudtrail errorCode=AccessDenied        filtres : = != > < * AND OR NOT ( )
  | stats count by userName, sourceIPAddress    | stats dc(awsRegion) AS regions
  | where count > 3     | table eventTime, eventName, target     | dedup awsRegion
  | sort -count         | head 5                                 | top eventName`,
  },
  dataset: {
    index: "cloudtrail",
    fields: ["eventTime", "eventName", "userName", "sourceIPAddress", "userAgent", "awsRegion", "errorCode", "target"],
    rows: cloudtrail,
  },
  tasks: [
    {
      id: "refus",
      prompt: "Commence par les refus : compte les appels en erreur AccessDenied par utilisateur et par adresse IP source.",
      type: "query",
      answers: ["index=cloudtrail errorCode=AccessDenied | stats count by userName, sourceIPAddress"],
      check: { column: "sourceIPAddress", values: [OFFICE, BAD] },
      hints: ["Filtre sur errorCode=AccessDenied, puis « | stats count by userName, sourceIPAddress »."],
      explanation: `Un seul refus depuis les bureaux (une erreur de manipulation), mais six en une minute depuis ${BAD}, une adresse jamais vue.`,
    },
    {
      id: "exploration",
      prompt: "Un GetCallerIdentity suivi de refus en rafale sur des services variés : qu'est-ce que cela révèle ?",
      type: "choice",
      options: [
        "Quelqu'un teste ce que permet une clé qu'il vient d'obtenir",
        "Une force brute sur le mot de passe console de dev-julie",
        "Un outil d'inventaire mal configuré par l'équipe cloud",
        "Une attaque par déni de service contre l'API IAM d'AWS",
      ],
      answers: [0],
      hints: ["GetCallerIdentity répond à la question « à qui appartient cette clé ? »."],
      explanation: "L'attaquant vérifie d'abord à qui appartient la clé, puis essaie des appels de découverte sur IAM, les secrets, les bases et KMS pour cartographier ses droits. L'outil Boto3 depuis une adresse inconnue confirme qu'il ne s'agit pas de dev-julie.",
    },
    {
      id: "comptes",
      prompt: `Quels comptes ont été utilisés depuis ${BAD} ? Compte les événements par userName.`,
      type: "query",
      answers: [`index=cloudtrail sourceIPAddress=${BAD} | stats count by userName`],
      check: { column: "userName", values: ["dev-julie", "admin-backup"] },
      hints: ["Un filtre sur sourceIPAddress, puis un stats count par userName."],
      explanation: "Deux comptes : la clé volée de dev-julie, puis admin-backup. L'attaquant a changé d'identité en cours de route.",
    },
    {
      id: "pivot",
      prompt: "Quel événement explique ce changement d'identité ?",
      type: "choice",
      options: [
        "CreateAccessKey : dev-julie a créé une clé pour admin-backup",
        "AssumeRole : dev-julie a endossé le rôle des sauvegardes",
        "ConsoleLogin : admin-backup s'est connecté à la console",
        "ListBuckets : la clé d'admin-backup était dans un bucket",
      ],
      answers: [0],
      hints: ["Cherche l'événement de 02:49 et son champ target."],
      explanation: "dev-julie avait le droit iam:CreateAccessKey sur tous les utilisateurs : l'attaquant s'est fabriqué une clé au nom d'un compte très privilégié. C'est une élévation de privilèges IAM classique.",
    },
    {
      id: "persistance",
      prompt: "Quel compte l'attaquant a-t-il créé pour revenir plus tard ? Affiche les créations d'utilisateurs avec la colonne target.",
      type: "query",
      answers: ["index=cloudtrail eventName=CreateUser | table eventTime, userName, target"],
      check: { column: "target", values: ["support-ops"] },
      hints: ["eventName=CreateUser, puis un table avec target."],
      explanation: "support-ops, auquel l'attaquant attache une politique puis crée une clé d'accès : un accès durable, même si les deux premières clés sont révoquées.",
    },
    {
      id: "regions",
      prompt: "Dans quelles régions des instances ont-elles été lancées ? Renvoie la colonne awsRegion, une ligne par région.",
      type: "query",
      answers: ["index=cloudtrail eventName=RunInstances | stats count by awsRegion"],
      check: { column: "awsRegion", values: ["ap-southeast-1", "sa-east-1"] },
      hints: ["eventName=RunInstances, puis « stats count by awsRegion » ou « dedup awsRegion »."],
      explanation: "Des instances GPU dans deux régions que l'entreprise n'utilise jamais : le minage se cache là où personne ne regarde. Une SCP limitant les régions autorisées l'aurait empêché.",
    },
    {
      id: "stoplogging",
      prompt: "L'attaquant a appelé StopLogging à 02:50. Pourquoi voit-on encore ses actions suivantes ?",
      type: "choice",
      options: [
        "Le trail d'organisation est géré depuis un autre compte",
        "StopLogging ne s'applique qu'après un délai de 24 heures",
        "CloudTrail ignore cet appel quand GuardDuty est activé",
        "La console AWS réactive la journalisation chaque heure",
      ],
      answers: [0],
      hints: ["Relis l'énoncé : d'où viennent ces journaux ?"],
      explanation: "L'attaquant a arrêté le trail du compte de production, mais pas le trail d'organisation, géré depuis le compte de sécurité qu'il ne contrôle pas. C'est exactement pour cela qu'on centralise les journaux hors de portée des comptes surveillés.",
    },
    {
      id: "endiguement",
      prompt: "Quelles actions d'endiguement et d'éradication sont nécessaires ? (plusieurs réponses)",
      type: "multi",
      options: [
        "Désactiver la clé de dev-julie",
        "Désactiver la clé créée pour admin-backup",
        "Désactiver support-ops, sa clé et sa politique",
        "Instantané puis arrêt des instances de minage",
        "Changer seulement le mot de passe de dev-julie",
        "Supprimer le trail d'organisation pour repartir à zéro",
      ],
      answers: [0, 1, 2, 3],
      hints: ["Trois identités sont aux mains de l'attaquant ; et on garde les preuves."],
      explanation: "Il faut couper les trois accès (les deux clés et le compte de persistance), arrêter le minage après avoir préservé les preuves, puis réactiver le trail du compte. Changer un mot de passe ne révoque aucune clé d'accès, et supprimer le trail détruirait les preuves.",
    },
  ],
};

// ───────────── AppSec : BOLA dans les journaux d'une API ─────────────

/** Journaux de la passerelle d'API, enrichis par l'application avec le propriétaire de la facture demandée. */
const apiRows: Row[] = [];
const api = (_time: string, user: string, ip: string, invoice: number, owner: string, status = 200) =>
  apiRows.push({ _time: `2026-10-14 ${_time}`, user, ip, method: "GET", path: `/api/v1/factures/${invoice}`, invoice, owner, status });

api("08:02:11", "a.moreau", "203.0.113.41", 1012, "a.moreau");
api("08:15:40", "b.nguyen", "203.0.113.77", 1021, "b.nguyen");
api("08:16:02", "b.nguyen", "203.0.113.77", 1022, "b.nguyen");
api("08:40:19", "d.lambert", "203.0.113.90", 1034, "d.lambert");
api("09:05:51", "a.moreau", "203.0.113.41", 1013, "a.moreau");
api("09:12:07", "e.martin", "203.0.113.12", 1045, "e.martin");
api("09:12:30", "e.martin", "203.0.113.12", 1046, "e.martin");
api("09:13:02", "e.martin", "203.0.113.12", 1047, "e.martin");
api("09:30:44", "c.leroy", "198.51.100.66", 1050, "c.leroy");
// À 09:31, c.leroy fait défiler les numéros de facture, une requête toutes les deux secondes.
const owners = ["e.martin", "f.dupuis", "g.roux", "h.blanc", "i.girard", "j.morel"];
for (let i = 1; i <= 24; i++) {
  const invoice = 1050 + i;
  const owner = invoice > 1071 ? "-" : invoice === 1055 || invoice === 1068 ? "c.leroy" : owners[i % owners.length];
  const t = 31 * 60 + 2 * i; // secondes écoulées depuis 09:00
  const time = `09:${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  // Les numéros au-delà de 1071 n'existent pas encore.
  api(time, "c.leroy", "198.51.100.66", invoice, owner, invoice > 1071 ? 404 : 200);
}
api("10:02:15", "b.nguyen", "203.0.113.77", 1023, "b.nguyen");
api("10:45:33", "d.lambert", "203.0.113.90", 1035, "d.lambert");
api("11:20:08", "f.dupuis", "203.0.113.55", 1057, "f.dupuis");
api("11:47:52", "g.roux", "203.0.113.60", 1058, "g.roux");

const leakedCount = apiRows.filter((r) => r.user === "c.leroy" && r.owner !== "c.leroy" && r.status === 200).length;

const apiLab: Lab = {
  id: "lab-api-bola",
  title: "API de facturation : un client qui lit les factures des autres",
  moduleId: "as-api",
  level: "intermediaire",
  minutes: 20,
  summary: "Détecter un BOLA dans les journaux d'une API, mesurer la fuite, puis choisir la correction et les obligations qui suivent.",
  context:
    "Le support reçoit un message : « en changeant le numéro dans l'adresse, je vois la facture d'un autre client ». Les journaux de la passerelle d'API sont enrichis par l'application avec le propriétaire de chaque facture demandée (champ owner). Écris tes requêtes, puis vérifie.",
  artifact: {
    title: "Index disponible",
    content: `Index : api · GET /api/v1/factures/<numéro> · 14/10/2026 · ${apiRows.length} événements
Champs : _time, user (client authentifié), ip, method, path, status,
         invoice (numéro de facture), owner (propriétaire de la facture)

Syntaxe disponible (sous-ensemble de SPL)
  index=api user=c.leroy status=200              filtres : = != > < * AND OR NOT ( )
  | stats dc(invoice) AS factures by user       | stats count
  | where factures > 10     | table _time, invoice, owner     | sort -factures`,
  },
  dataset: { index: "api", fields: ["_time", "user", "ip", "method", "path", "invoice", "owner", "status"], rows: apiRows },
  tasks: [
    {
      id: "enumeration",
      prompt: "Compte le nombre de factures distinctes consultées par chaque client, et ne garde que ceux qui en ont consulté plus de 10. Nomme la colonne factures.",
      type: "query",
      answers: ["index=api | stats dc(invoice) AS factures by user | where factures > 10"],
      check: { column: "user", values: ["c.leroy"] },
      hints: ["dc(invoice) compte les numéros distincts ; « where factures > 10 » vient après le stats."],
      explanation: "c.leroy a consulté 25 factures en moins d'une minute, avec des numéros qui se suivent : une énumération automatisée.",
    },
    {
      id: "fuite",
      prompt: "Combien de factures appartenant à d'autres clients lui ont réellement été renvoyées (statut 200) ? Renvoie le résultat dans une colonne count.",
      type: "query",
      answers: ["index=api user=c.leroy owner!=c.leroy status=200 | stats count"],
      check: { column: "count", values: [leakedCount] },
      hints: ["Trois filtres : l'utilisateur, un propriétaire différent (owner!=c.leroy) et le statut 200, puis « | stats count »."],
      explanation: `${leakedCount} factures d'autres clients ont été renvoyées. Les numéros au-delà de 1071 répondent 404 : ils n'existent pas encore.`,
    },
    {
      id: "risque",
      prompt: "De quel risque de l'OWASP API Security Top 10 s'agit-il ?",
      type: "choice",
      options: [
        "API1 : autorisation défaillante au niveau des objets (BOLA)",
        "API2 : authentification défaillante des clients de l'API",
        "API4 : consommation de ressources sans aucune limite",
        "API8 : mauvaise configuration de sécurité de l'API",
      ],
      answers: [0],
      hints: ["c.leroy est bien authentifié : le problème est ailleurs."],
      explanation: "L'utilisateur est correctement authentifié, mais l'API ne vérifie pas que la facture demandée lui appartient. L'absence de limitation de débit (API4) a aggravé l'énumération, sans en être la cause.",
    },
    {
      id: "correction",
      prompt: "Quelle correction traite la cause ?",
      type: "choice",
      options: [
        "Filtrer la requête de données par le client de la session",
        "Remplacer les numéros de facture par des identifiants UUID",
        "Limiter chaque client à dix requêtes par minute sur l'API",
        "Masquer le numéro de facture dans l'application mobile",
      ],
      answers: [0],
      hints: ["Quelle est la seule mesure qui empêche de lire une facture d'autrui, même avec son identifiant ?"],
      explanation: "La requête doit être restreinte aux objets du client authentifié (filter_by(id=…, client_id=current_user.client_id)), avec un test automatisé « A ne lit pas la facture de B ». Les UUID et les quotas sont de bonnes défenses en profondeur, pas la correction.",
    },
    {
      id: "complements",
      prompt: "Quelles mesures complémentaires sont utiles ? (plusieurs réponses)",
      type: "multi",
      options: [
        "Un test automatisé « A ne lit pas l'objet de B » dans la CI",
        "Une alerte sur un nombre anormal d'objets distincts par client",
        "Une limitation de débit par client sur cette route",
        "Des identifiants non devinables, en défense en profondeur",
        "Un message d'erreur détaillant le propriétaire de la facture",
        "Le retrait de l'authentification, devenue inutile",
      ],
      answers: [0, 1, 2, 3],
      hints: ["Prévenir la régression, détecter, ralentir, compliquer."],
      explanation: "Le test empêche la régression, l'alerte (la requête de la première question) détecte une nouvelle énumération, la limitation de débit la ralentit, les UUID la compliquent. Un message d'erreur bavard aiderait au contraire l'attaquant.",
    },
    {
      id: "rgpd",
      prompt: "Les factures contiennent nom, adresse et montants. Quelle obligation suit cette découverte ?",
      type: "choice",
      options: [
        "Notifier la CNIL sous 72 h si la fuite présente un risque",
        "Aucune : la fuite vient d'un client, pas d'un pirate",
        "Prévenir l'ANSSI, seule compétente pour les données",
        "Attendre une plainte de l'un des clients concernés",
      ],
      answers: [0],
      hints: ["Des données personnelles ont été divulguées à un tiers non autorisé."],
      explanation: "C'est une violation de données personnelles (RGPD, article 33) : notification à la CNIL sous 72 h sauf risque improbable, information des personnes si le risque est élevé, et inscription au registre des violations dans tous les cas.",
    },
  ],
};

// ───────────── AppSec : revue de code ─────────────

const codeReviewLab: Lab = {
  id: "lab-code-review",
  title: "Revue de code : l'API de factures",
  moduleId: "as-code",
  level: "intermediaire",
  minutes: 20,
  summary: "Relire une petite application Flask, repérer les faiblesses, les nommer (CWE) et choisir les corrections.",
  context:
    "Une équipe te demande une revue de sécurité avant la mise en production de son API de factures. Lis le code ligne par ligne, en suivant les données qui viennent de la requête HTTP.",
  artifact: {
    title: "app.py",
    content: ` 1  from flask import Flask, request, jsonify, session
 2  import hashlib, random, sqlite3, subprocess
 3
 4  app = Flask(__name__)
 5  app.secret_key = "factures-2026"
 6  db = sqlite3.connect("factures.db", check_same_thread=False)
 7
 8  def hash_password(pwd):
 9      return hashlib.md5(pwd.encode()).hexdigest()
10
11  @app.post("/connexion")
12  def connexion():
13      email = request.form["email"]
14      row = db.execute("SELECT id, mdp FROM clients WHERE email = ?", (email,)).fetchone()
15      if not row or row[1] != hash_password(request.form["mdp"]):
16          return jsonify(erreur="E-mail ou mot de passe incorrect"), 401
17      session["client"] = row[0]
18      return jsonify(ok=True)
19
20  @app.get("/factures/recherche")
21  def recherche():
22      terme = request.args.get("q", "")
23      sql = f"SELECT id, montant FROM factures WHERE client = {session['client']} AND libelle LIKE '%{terme}%'"
24      return jsonify(db.execute(sql).fetchall())
25
26  @app.get("/factures/<int:fid>")
27  def facture(fid):
28      if "client" not in session:
29          return jsonify(erreur="non connecté"), 401
30      return jsonify(db.execute("SELECT * FROM factures WHERE id = ?", (fid,)).fetchone())
31
32  @app.post("/factures/<int:fid>/pdf")
33  def pdf(fid):
34      nom = request.form["nom"]
35      subprocess.run(f"wkhtmltopdf /tmp/{fid}.html /exports/{nom}.pdf", shell=True)
36      return jsonify(ok=True)
37
38  @app.post("/mot-de-passe/oubli")
39  def oubli():
40      code = str(random.randint(100000, 999999))
41      envoyer_mail(request.form["email"], f"Ton code de réinitialisation : {code}")
42      return jsonify(ok=True)
43
44  if __name__ == "__main__":
45      app.run(host="0.0.0.0", debug=True)`,
  },
  tasks: [
    {
      id: "sqli",
      prompt: "À quelle ligne se trouve une injection SQL ?",
      type: "number",
      answers: [23],
      placeholder: "numéro de ligne",
      hints: ["Cherche une requête construite avec une f-string à partir d'une donnée de la requête HTTP. La ligne 14, elle, est paramétrée."],
      explanation: "Ligne 23 : le paramètre q est inséré tel quel dans la requête. Un terme comme « %' OR '1'='1 » renvoie les factures de tous les clients. Correction : paramètres « ? » pour le client et pour le motif LIKE.",
    },
    {
      id: "cwe",
      prompt: "Quel est l'identifiant CWE de cette faiblesse ? (ex. CWE-79)",
      type: "text",
      answers: ["CWE-89", "89", "CWE 89"],
      placeholder: "CWE-…",
      hints: ["C'est l'une des plus célèbres du CWE Top 25."],
      explanation: "CWE-89 : neutralisation incorrecte d'éléments spéciaux dans une commande SQL. Citer le CWE dans un constat donne un vocabulaire commun avec les outils et les développeurs.",
    },
    {
      id: "acces",
      prompt: "Que reproches-tu à la route de la ligne 30 ?",
      type: "choice",
      options: [
        "Tout client connecté lit n'importe quelle facture",
        "La requête SQL est injectable par le paramètre fid",
        "Un client non connecté peut lire toutes les factures",
        "La facture est renvoyée sans être chiffrée en base",
      ],
      answers: [0],
      hints: ["La connexion est vérifiée ligne 28. Et la propriété de la facture ?"],
      explanation: "La route vérifie que l'utilisateur est connecté, pas que la facture lui appartient : c'est un BOLA (CWE-639). La requête est paramétrée et fid est un entier : pas d'injection. Correction : WHERE id = ? AND client = ?.",
    },
    {
      id: "commande",
      prompt: "À quelle ligne une injection de commande système est-elle possible ?",
      type: "number",
      answers: [35],
      placeholder: "numéro de ligne",
      hints: ["Cherche shell=True et une donnée qui vient du formulaire."],
      explanation: "Ligne 35 : le champ nom est inséré dans une commande exécutée par un shell. « x; curl … | sh » exécuterait n'importe quoi sur le serveur (CWE-78). Correction : liste d'arguments sans shell et nom de fichier validé par une liste d'autorisation.",
    },
    {
      id: "hachage",
      prompt: "Par quoi remplacer le hachage de la ligne 9 ?",
      type: "choice",
      options: ["Argon2id, lent et salé", "SHA-256 avec un sel commun", "AES-256 avec une clé en config", "Base64, pour ne rien stocker en clair"],
      answers: [0],
      hints: ["Un mot de passe se protège avec une fonction volontairement lente."],
      explanation: "MD5 se calcule à des milliards de coups par seconde : une base volée se casse très vite. Argon2id (ou scrypt, bcrypt) est lent et salé par mot de passe. Un chiffrement est réversible, et Base64 n'est qu'un encodage.",
    },
    {
      id: "autres",
      prompt: "Quels autres défauts relèves-tu ? (plusieurs réponses)",
      type: "multi",
      options: [
        "Ligne 5 : clé secrète des sessions écrite dans le code",
        "Ligne 40 : code de réinitialisation tiré avec random",
        "Ligne 45 : mode debug actif, exposé sur toutes les interfaces",
        "Ligne 14 : requête SQL construite par concaténation",
        "Ligne 16 : message qui révèle si l'e-mail existe",
      ],
      answers: [0, 1, 2],
      hints: ["Deux de ces propositions décrivent en fait du code correct."],
      explanation: "La clé de session codée en dur permet de forger des sessions ; random est prévisible (il faut secrets) ; le débogueur Flask exposé permet l'exécution de code. La ligne 14 est paramétrée, et le message de la ligne 16 est volontairement identique dans les deux cas.",
    },
    {
      id: "sast",
      prompt: "Laquelle de ces faiblesses un outil SAST risque-t-il le plus de manquer ?",
      type: "choice",
      options: [
        "Le contrôle de propriété manquant de la ligne 30",
        "La requête SQL construite par f-string à la ligne 23",
        "L'appel subprocess avec shell=True de la ligne 35",
        "Le mode debug activé au démarrage, ligne 45",
      ],
      answers: [0],
      hints: ["Lesquelles sont des motifs syntaxiques, et laquelle une règle métier ?"],
      explanation: "Les injections et le mode debug sont des motifs que les règles SAST reconnaissent. Savoir qui a le droit de lire quelle facture est une règle métier : c'est le rôle de la revue humaine et des tests d'autorisation.",
    },
  ],
};

// ───────────── AppSec : workflow CI à durcir ─────────────

const ghaLab: Lab = {
  id: "lab-gha-hardening",
  title: "Durcir un workflow GitHub Actions",
  moduleId: "as-supply",
  level: "avance",
  minutes: 15,
  summary: "Repérer dans un workflow les erreurs qui livrent les secrets et le dépôt à un contributeur malveillant.",
  context:
    "Ce workflow tourne sur chaque demande de fusion d'un dépôt open source, y compris celles qui viennent de dépôts dupliqués (forks) par des inconnus. Il déploie une prévisualisation sur AWS.",
  artifact: {
    title: ".github/workflows/ci.yml",
    content: ` 1  name: ci
 2  on:
 3    pull_request_target:
 4      branches: [main]
 5  permissions: write-all
 6  jobs:
 7    build:
 8      runs-on: ubuntu-latest
 9      steps:
10        - uses: actions/checkout@v4
11          with:
12            ref: \${{ github.event.pull_request.head.sha }}
13        - uses: tierce/setup-outils@v2
14        - run: curl -sL https://outils.example.com/install.sh | bash
15        - run: npm install
16        - run: npm test
17        - name: Déploiement de prévisualisation
18          env:
19            AWS_ACCESS_KEY_ID: \${{ secrets.AWS_ACCESS_KEY_ID }}
20            AWS_SECRET_ACCESS_KEY: \${{ secrets.AWS_SECRET_ACCESS_KEY }}
21          run: ./scripts/deploy-preview.sh`,
  },
  tasks: [
    {
      id: "critique",
      prompt: "Quelle combinaison est la plus dangereuse ?",
      type: "choice",
      options: [
        "pull_request_target, code de la PR récupéré, puis secrets fournis",
        "ubuntu-latest comme exécuteur, sans version précise du système",
        "npm test lancé avant le déploiement de la prévisualisation",
        "Le nom « ci » du workflow, trop générique pour être repéré",
      ],
      answers: [0],
      hints: ["Lignes 3, 12 et 19-20 : qui écrit le code exécuté, et avec quels secrets ?"],
      explanation: "pull_request_target s'exécute avec les secrets du dépôt ; la ligne 12 récupère pourtant le code proposé par un inconnu, que npm install et npm test exécutent. Un contributeur malveillant n'a qu'à modifier package.json pour voler les clés AWS : c'est l'empoisonnement du pipeline (Poisoned Pipeline Execution).",
    },
    {
      id: "permissions",
      prompt: "Par quoi remplacer la ligne 5 ?",
      type: "choice",
      options: [
        "permissions: contents: read, élargi par tâche si besoin",
        "permissions: write-all, limité à la branche main",
        "Supprimer la ligne : les droits par défaut suffisent",
        "permissions: read-all, avec un jeton personnel en plus",
      ],
      answers: [0],
      hints: ["Le jeton du pipeline doit avoir le moins de droits possible."],
      explanation: "Avec write-all, une étape compromise peut pousser du code, modifier des versions ou des workflows. On déclare contents: read en tête, puis on accorde à une tâche précise seulement ce dont elle a besoin. Les droits par défaut dépendent du réglage du dépôt : mieux vaut les écrire.",
    },
    {
      id: "epinglage",
      prompt: "Que faire de l'action tierce de la ligne 13 ?",
      type: "choice",
      options: [
        "L'épingler par l'empreinte SHA complète d'un commit relu",
        "La garder en @v2, l'étiquette protège des changements",
        "La passer en @main pour avoir toujours la dernière version",
        "La remplacer par un script curl téléchargé à chaque exécution",
      ],
      answers: [0],
      hints: ["Une étiquette peut être déplacée par le propriétaire de l'action."],
      explanation: "Une étiquette comme @v2 peut pointer demain vers du code malveillant (affaire tj-actions/changed-files, 2025). L'empreinte d'un commit relu est immuable ; Dependabot peut ensuite proposer les mises à jour.",
    },
    {
      id: "oidc",
      prompt: "Par quel mécanisme remplacer les clés AWS des lignes 19-20 ? (un mot ou un sigle)",
      type: "text",
      answers: ["OIDC", "fédération OIDC", "federation OIDC", "OpenID Connect"],
      placeholder: "mécanisme",
      hints: ["Le pipeline échange un jeton signé par GitHub contre un rôle AWS temporaire."],
      explanation: "Avec la fédération OIDC, aucune clé n'est stockée : le pipeline obtient un rôle temporaire, restreint par la politique de confiance au dépôt, à la branche et à l'environnement.",
    },
    {
      id: "autres",
      prompt: "Quelles autres lignes posent problème ? (plusieurs réponses)",
      type: "multi",
      options: [
        "Ligne 14 : script téléchargé et exécuté sans vérification",
        "Ligne 15 : npm install exécute les scripts et ignore le verrouillage",
        "Ligne 8 : ubuntu-latest est un exécuteur réputé non sûr",
        "Ligne 16 : des tests ne doivent jamais tourner en CI",
      ],
      answers: [0, 1],
      hints: ["Deux lignes font confiance à du code téléchargé sans contrôle."],
      explanation: "curl | bash exécute ce que le serveur renvoie ce jour-là ; npm install peut changer de versions et lance les scripts d'installation. On préfère un outil épinglé et vérifié, et npm ci --ignore-scripts. Les exécuteurs hébergés éphémères sont au contraire une bonne pratique.",
    },
  ],
};

// ───────────── GRC : classer des constats d'audit ─────────────

const NC_OPTIONS = ["Non-conformité majeure", "Non-conformité mineure", "Observation (point sensible)", "Opportunité d'amélioration"];

const auditLab: Lab = {
  id: "lab-audit-constats",
  title: "Classer les constats d'un audit ISO 27001",
  moduleId: "grc-audit",
  level: "intermediaire",
  minutes: 15,
  summary: "À partir de notes d'audit, distinguer non-conformités majeures et mineures, observations et pistes d'amélioration.",
  context:
    "Tu prépares la réunion de clôture d'un audit interne ISO 27001 sur la gestion des accès et la sécurité opérationnelle. Voici tes notes de terrain : classe chaque constat comme le ferait un auditeur de certification.",
  artifact: {
    title: "notes-audit.txt",
    content: `A. Départs du trimestre : 25 dossiers échantillonnés sur 140. Pour 24, le compte a été désactivé le jour
   du départ, comme l'exige la procédure. Pour 1, le compte était encore actif trois semaines plus tard.

B. Revues des droits d'accès : la politique exige une revue semestrielle des comptes à privilèges.
   Aucune revue n'a été réalisée depuis 18 mois ; personne n'en a la charge depuis le départ du RSSI adjoint.

C. Analyse de vulnérabilités : scans mensuels réalisés et suivis. La licence de l'outil expire dans deux mois
   et aucun budget n'est prévu pour la renouveler.

D. Revue de direction : complète et tenue à la bonne fréquence. Les indicateurs sont présentés sur le seul
   trimestre en cours ; une vue de la tendance sur un an aiderait la direction.

E. Sauvegardes : le responsable d'exploitation affirme que les restaurations sont testées chaque trimestre.
   Il ne présente ni compte rendu ni ticket.`,
  },
  tasks: [
    {
      id: "a",
      prompt: "Comment classer le constat A ?",
      type: "choice",
      options: NC_OPTIONS,
      answers: [1],
      hints: ["Le processus existe et fonctionne dans 24 cas sur 25."],
      explanation: "Écart ponctuel dans un processus en place : non-conformité mineure. L'audité présente un plan d'action, vérifié à l'audit suivant.",
    },
    {
      id: "b",
      prompt: "Comment classer le constat B ?",
      type: "choice",
      options: NC_OPTIONS,
      answers: [0],
      hints: ["L'exigence est-elle appliquée, même partiellement ?"],
      explanation: "Une exigence de la politique n'est plus du tout appliquée depuis 18 mois, sans responsable : défaillance du système, non-conformité majeure. Elle bloque la certification tant qu'elle n'est pas corrigée.",
    },
    {
      id: "c",
      prompt: "Comment classer le constat C ?",
      type: "choice",
      options: NC_OPTIONS,
      answers: [2],
      hints: ["Y a-t-il un écart aujourd'hui ?"],
      explanation: "Aucun écart aujourd'hui, mais un risque d'écart dans deux mois : c'est une observation, à suivre.",
    },
    {
      id: "d",
      prompt: "Comment classer le constat D ?",
      type: "choice",
      options: NC_OPTIONS,
      answers: [3],
      hints: ["L'exigence est respectée ; l'auditeur suggère seulement un mieux."],
      explanation: "La revue de direction est conforme : la vue de tendance est une opportunité d'amélioration, libre à l'audité.",
    },
    {
      id: "e",
      prompt: "Que fais-tu de la déclaration E ?",
      type: "choice",
      options: [
        "Demander les preuves ; sans elles, constater un écart",
        "L'accepter : le responsable connaît bien son métier",
        "La classer en opportunité d'amélioration, sans suite",
        "La retirer du rapport, faute de pouvoir la vérifier",
      ],
      answers: [0],
      hints: ["Un audit repose sur des preuves vérifiables."],
      explanation: "Une déclaration n'est pas une preuve. L'auditeur demande les comptes rendus ou tickets des tests ; s'ils n'existent pas, les tests ne sont pas démontrés et l'écart est constaté (au moins mineur).",
    },
    {
      id: "bloquants",
      prompt: "Parmi A, B, C et D, combien de constats bloqueraient une certification en l'état ?",
      type: "number",
      answers: [1],
      placeholder: "nombre",
      hints: ["Seules les non-conformités majeures bloquent la certification."],
      explanation: "Seul B, la non-conformité majeure. A demande un plan d'action ; C et D ne sont pas des écarts.",
    },
  ],
};

// ───────────── GRC : RTO, RPO et rançongiciel ─────────────

const continuityLab: Lab = {
  id: "lab-continuite-rpo",
  title: "Rançongiciel : les objectifs de reprise sont-ils tenus ?",
  moduleId: "grc-continuite",
  level: "intermediaire",
  minutes: 15,
  summary: "Confronter le BIA à la réalité des sauvegardes après un rançongiciel : données perdues, RPO tenus ou non, ordre de reprise.",
  context:
    "Jeudi 15 octobre 2026 à 16:40, un rançongiciel chiffre tous les serveurs de la salle informatique, y compris le NAS. Les copies hors site sont intactes. La direction te demande ce qui est perdu et dans quel ordre redémarrer.",
  artifact: {
    title: "bia-et-sauvegardes.txt",
    content: `Facturation   RTO 8 h    RPO 1 h
  complète chaque nuit à 01:00 ; journaux de transactions toutes les 15 min, copiés hors site

CRM           RTO 24 h   RPO 4 h
  complète chaque nuit à 01:00 sur le NAS, copiée hors site chaque nuit à 02:00

Fichiers      RTO 48 h   RPO 24 h
  chaque nuit à 01:00 sur le NAS ; copie hors site le dimanche à 03:00 seulement

Messagerie    RTO 4 h    RPO 0
  Microsoft 365 (SaaS), non touchée par l'attaque

Tests de restauration (juin 2026) : Facturation 5 h, CRM 3 h, Fichiers 30 h.
Rappel : jeudi 15 octobre 2026 ; le dimanche précédent est le 11 octobre.`,
  },
  tasks: [
    {
      id: "facturation",
      prompt: "Facturation : au plus, combien de minutes de données sont perdues ?",
      type: "number",
      answers: [15],
      placeholder: "minutes",
      hints: ["Les journaux de transactions sont copiés hors site toutes les 15 minutes."],
      explanation: "On restaure la sauvegarde de la nuit, puis on rejoue les journaux de transactions copiés hors site : au pire, les 15 dernières minutes sont perdues. Le RPO d'une heure est tenu.",
    },
    {
      id: "crm",
      prompt: "CRM : combien de minutes de données sont perdues ? (le NAS est chiffré)",
      type: "number",
      answers: [880],
      tolerance: 5,
      placeholder: "minutes",
      hints: ["La seule copie saine est la copie hors site de 02:00 ; compte jusqu'à 16:40."],
      explanation: "De 02:00 à 16:40 : 14 h 40, soit 880 minutes. Le RPO de 4 heures n'est pas tenu : une sauvegarde par nuit ne peut pas garantir mieux que 24 heures.",
    },
    {
      id: "fichiers",
      prompt: "Fichiers : combien d'heures de données sont perdues ? (arrondis au dixième)",
      type: "number",
      answers: [109.7],
      tolerance: 0.5,
      placeholder: "heures",
      hints: ["Le NAS est chiffré : il faut repartir de la copie hors site du dimanche 11 octobre à 03:00."],
      explanation: "Du dimanche 03:00 au jeudi 16:40 : 4 jours et 13 h 40, soit environ 109,7 heures. Le RPO de 24 heures est largement dépassé, parce que la seule copie quotidienne était dans la même salle que les serveurs.",
    },
    {
      id: "rpo",
      prompt: "Quels RPO ne sont pas tenus ? (plusieurs réponses)",
      type: "multi",
      options: ["Facturation", "CRM", "Fichiers", "Messagerie"],
      answers: [1, 2],
      hints: ["Compare tes trois calculs aux objectifs du BIA."],
      explanation: "CRM (14 h 40 pour 4 h) et Fichiers (109,7 h pour 24 h). La facturation tient grâce aux journaux de transactions, et la messagerie SaaS n'est pas touchée.",
    },
    {
      id: "ordre",
      prompt: "Dans quel ordre redémarrer les applications touchées ?",
      type: "choice",
      options: ["Facturation, puis CRM, puis Fichiers", "Fichiers, puis CRM, puis Facturation", "CRM, puis Facturation, puis Fichiers", "Les trois en parallèle, sans priorité"],
      answers: [0],
      hints: ["Le BIA fixe l'ordre de reprise : regarde les RTO."],
      explanation: "On suit les RTO du BIA : la facturation (8 h) d'abord, puis le CRM (24 h), puis les fichiers (48 h). Les restaurations testées en juin (5 h, 3 h, 30 h) montrent que ces délais sont tenables, à condition de commencer par le plus critique.",
    },
    {
      id: "ameliorations",
      prompt: "Quelles améliorations recommandes-tu ? (plusieurs réponses)",
      type: "multi",
      options: [
        "Une copie quotidienne hors ligne ou immuable des fichiers",
        "Des sauvegardes plus fréquentes ou une réplication du CRM",
        "Des identifiants d'administration des sauvegardes séparés du domaine",
        "Des sauvegardes conservées seulement sur le NAS, plus rapide à restaurer",
        "La suppression des tests de restauration, trop longs à organiser",
      ],
      answers: [0, 1, 2],
      hints: ["Règle 3-2-1-1-0, et fréquence dictée par le RPO."],
      explanation: "La fréquence des sauvegardes doit découler du RPO (CRM), une copie doit échapper au rançongiciel (hors ligne ou immuable, règle 3-2-1-1-0), et les comptes de sauvegarde ne doivent pas être ceux du domaine. Garder les copies sur le seul NAS est précisément ce qui a échoué.",
    },
  ],
};

export const extraLabs: Lab[] = [cloudtrailLab, apiLab, codeReviewLab, ghaLab, auditLab, continuityLab];
