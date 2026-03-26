const { PrismaClient } = require("./generated/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const DEFAULT_ADMIN = {
  nom: "ADMINISTRATEUR",
  prenom: "SYSTÈME",
  matricule: "ADMIN001",
  email: "admin@henkel-app.local",
  password: "Admin@2024!Henkel",
  droitsId: 1,
  siegeId: 2,
};

const DEFAULT_MANAGER = {
  nom: "MANAGER",
  prenom: "HENKEL",
  matricule: "MANAGER001",
  email: "manager@henkel-app.local",
  password: "Manager@2024!Henkel",
  droitsId: 2,
  siegeId: 2,
};

async function main() {
  console.log("Début du seeding Henkel...");

  try {
    console.log("Création des sièges sociaux...");

    await prisma.siege.upsert({
      where: { code: "ORAN" },
      update: {},
      create: {
        id: 1,
        code: "ORAN",
        nom: "Oran",
        actif: true,
      },
    });

    await prisma.siege.upsert({
      where: { code: "ALGER" },
      update: {},
      create: {
        id: 2,
        code: "ALGER",
        nom: "Alger",
        actif: true,
      },
    });

    await prisma.siege.upsert({
      where: { code: "CONSTANTINE" },
      update: {},
      create: {
        id: 3,
        code: "CONSTANTINE",
        nom: "Constantine",
        actif: true,
      },
    });

    console.log("Sièges créés.");

    console.log("Création des droits d'accès...");

    await prisma.droitAcces.upsert({
      where: { id: 1 },
      update: {},
      create: {
        id: 1,
        peut_voir_tous_les_passeports: true,
        peut_ajouter_formation: true,
        peut_valider_formations: true,
        peut_modifier_mobilite: true,
        peut_assigner_formation: true,
        peut_voir_stats_globale: true,
      },
    });

    await prisma.droitAcces.upsert({
      where: { id: 2 },
      update: {},
      create: {
        id: 2,
        peut_voir_tous_les_passeports: true,
        peut_ajouter_formation: false,
        peut_valider_formations: true,
        peut_modifier_mobilite: true,
        peut_assigner_formation: true,
        peut_voir_stats_globale: true,
      },
    });

    await prisma.droitAcces.upsert({
      where: { id: 3 },
      update: {},
      create: {
        id: 3,
        peut_voir_tous_les_passeports: false,
        peut_ajouter_formation: false,
        peut_valider_formations: false,
        peut_modifier_mobilite: false,
        peut_assigner_formation: false,
        peut_voir_stats_globale: false,
      },
    });

    console.log("Droits créés.");

    console.log("Création du poste par défaut...");

    const posteDefault = await prisma.poste.upsert({
      where: { id: 1 },
      update: {
        nom: "Administrateur Système",
        description: "Poste d'administration avec les privilèges nécessaires à la gestion de l'application Henkel.",
      },
      create: {
        id: 1,
        nom: "Administrateur Système",
        description: "Poste d'administration avec les privilèges nécessaires à la gestion de l'application Henkel.",
      },
    });

    console.log("Poste par défaut créé.");

    console.log("Création de l'administrateur...");

    const adminPasswordHash = await bcrypt.hash(DEFAULT_ADMIN.password, 12);

    await prisma.utilisateur.upsert({
      where: { matricule: DEFAULT_ADMIN.matricule },
      update: {
        nom: DEFAULT_ADMIN.nom,
        prenom: DEFAULT_ADMIN.prenom,
        email: DEFAULT_ADMIN.email,
        mot_de_passe: adminPasswordHash,
        droits_id: DEFAULT_ADMIN.droitsId,
        actif: true,
        siege_id: DEFAULT_ADMIN.siegeId,
      },
      create: {
        nom: DEFAULT_ADMIN.nom,
        prenom: DEFAULT_ADMIN.prenom,
        matricule: DEFAULT_ADMIN.matricule,
        email: DEFAULT_ADMIN.email,
        mot_de_passe: adminPasswordHash,
        date_recrutement: new Date("2024-01-01"),
        droits_id: DEFAULT_ADMIN.droitsId,
        actif: true,
        siege_id: DEFAULT_ADMIN.siegeId,
      },
    });

    console.log("Administrateur créé.");

    console.log("Création du manager...");

    const managerPasswordHash = await bcrypt.hash(DEFAULT_MANAGER.password, 12);

    await prisma.utilisateur.upsert({
      where: { matricule: DEFAULT_MANAGER.matricule },
      update: {
        nom: DEFAULT_MANAGER.nom,
        prenom: DEFAULT_MANAGER.prenom,
        email: DEFAULT_MANAGER.email,
        mot_de_passe: managerPasswordHash,
        droits_id: DEFAULT_MANAGER.droitsId,
        actif: true,
        siege_id: DEFAULT_MANAGER.siegeId,
      },
      create: {
        nom: DEFAULT_MANAGER.nom,
        prenom: DEFAULT_MANAGER.prenom,
        matricule: DEFAULT_MANAGER.matricule,
        email: DEFAULT_MANAGER.email,
        mot_de_passe: managerPasswordHash,
        date_recrutement: new Date("2024-01-01"),
        droits_id: DEFAULT_MANAGER.droitsId,
        actif: true,
        siege_id: DEFAULT_MANAGER.siegeId,
      },
    });

    console.log("Manager créé.");

    console.log("\n=== INFORMATIONS DE CONNEXION ===");
    console.log("Administrateur :");
    console.log(`- E-mail : ${DEFAULT_ADMIN.email}`);
    console.log(`- Mot de passe : ${DEFAULT_ADMIN.password}`);
    console.log(`- Matricule : ${DEFAULT_ADMIN.matricule}`);
    console.log(`- Droits : Administrateur complet (ID : ${DEFAULT_ADMIN.droitsId})`);

    console.log("\nManager :");
    console.log(`- E-mail : ${DEFAULT_MANAGER.email}`);
    console.log(`- Mot de passe : ${DEFAULT_MANAGER.password}`);
    console.log(`- Matricule : ${DEFAULT_MANAGER.matricule}`);
    console.log(`- Droits : Manager (ID : ${DEFAULT_MANAGER.droitsId})`);

    console.log("\nPoste par défaut :");
    console.log(`- Nom : ${posteDefault.nom}`);
    console.log(`- ID : ${posteDefault.id}`);
    console.log(`- Description : ${posteDefault.description}`);
  } catch (error) {
    console.error("Erreur lors du seeding :", error);
    throw error;
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("\nSeeding terminé avec succès.");
  })
  .catch(async (error) => {
    console.error("Erreur fatale :", error);
    await prisma.$disconnect();
    process.exit(1);
  });
