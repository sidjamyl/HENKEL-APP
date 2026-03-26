/**
 * PRE-MIGRATION SCRIPT - HENKEL-APP
 *
 * Run this script before `prisma db push` to preserve data during breaking
 * schema changes.
 *
 * Handled changes:
 * 1. SiegeSocial enum -> Siege table + siege_id FK on Utilisateur and Session
 * 2. Session.budget (Int) -> budget_ttc (Float)
 * 3. Creation of Categorie table
 *
 * This script is idempotent and can be run multiple times safely.
 */

const { PrismaClient } = require('./generated/client')

const prisma = new PrismaClient()
const SEPARATOR = '='.repeat(60)

async function tableExists(tableName) {
  const result = await prisma.$queryRawUnsafe(`
    SELECT COUNT(*) as cnt FROM INFORMATION_SCHEMA.TABLES
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '${tableName}'
  `)
  return Number(result[0].cnt) > 0
}

async function columnExists(tableName, columnName) {
  const result = await prisma.$queryRawUnsafe(`
    SELECT COUNT(*) as cnt FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = '${tableName}'
    AND COLUMN_NAME = '${columnName}'
  `)
  return Number(result[0].cnt) > 0
}

async function columnIsEnum(tableName, columnName) {
  const result = await prisma.$queryRawUnsafe(`
    SELECT DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = '${tableName}'
    AND COLUMN_NAME = '${columnName}'
  `)

  if (result.length === 0) return false
  return result[0].DATA_TYPE === 'enum'
}

async function getCount(tableName) {
  try {
    const result = await prisma.$queryRawUnsafe(`SELECT COUNT(*) as cnt FROM \`${tableName}\``)
    return Number(result[0].cnt)
  } catch {
    return -1
  }
}

async function step1_createSiegeTable() {
  console.log('\n[1/5] Table Siege')

  if (await tableExists('Siege')) {
    console.log('  [i] Table Siege deja presente, verification des donnees...')
    const count = await getCount('Siege')
    console.log(`  [i] ${count} siege(s) trouve(s)`)

    if (count === 0) {
      console.log('  [!] Table vide, insertion des sieges...')
      await prisma.$executeRawUnsafe(`
        INSERT INTO Siege (id, code, nom, actif) VALUES
        (1, 'ORAN', 'Oran', 1),
        (2, 'ALGER', 'Alger', 1),
        (3, 'CONSTANTINE', 'Constantine', 1)
      `)
      console.log('  [ok] 3 sieges inseres')
    }

    return
  }

  console.log('  [*] Creation de la table Siege...')
  await prisma.$executeRawUnsafe(`
    CREATE TABLE \`Siege\` (
      \`id\` INT NOT NULL AUTO_INCREMENT,
      \`code\` VARCHAR(191) NOT NULL,
      \`nom\` VARCHAR(191) NOT NULL,
      \`actif\` TINYINT(1) NOT NULL DEFAULT 1,
      PRIMARY KEY (\`id\`),
      UNIQUE KEY \`Siege_code_key\` (\`code\`)
    )
  `)

  await prisma.$executeRawUnsafe(`
    INSERT INTO \`Siege\` (\`id\`, \`code\`, \`nom\`, \`actif\`) VALUES
    (1, 'ORAN', 'Oran', 1),
    (2, 'ALGER', 'Alger', 1),
    (3, 'CONSTANTINE', 'Constantine', 1)
  `)

  console.log('  [ok] Table Siege creee avec ORAN=1, ALGER=2, CONSTANTINE=3')
}

async function step2_createCategorieTable() {
  console.log('\n[2/5] Table Categorie')

  if (await tableExists('Categorie')) {
    console.log('  [i] Table Categorie deja presente')
    return
  }

  console.log('  [*] Creation de la table Categorie...')
  await prisma.$executeRawUnsafe(`
    CREATE TABLE \`Categorie\` (
      \`id\` INT NOT NULL AUTO_INCREMENT,
      \`code\` VARCHAR(191) NOT NULL,
      \`nom\` VARCHAR(191) NOT NULL,
      \`actif\` TINYINT(1) NOT NULL DEFAULT 1,
      PRIMARY KEY (\`id\`),
      UNIQUE KEY \`Categorie_code_key\` (\`code\`)
    )
  `)

  console.log('  [ok] Table Categorie creee')
}

async function step3_migrateUtilisateurSiege() {
  console.log('\n[3/5] Migration Utilisateur.siege -> siege_id')

  const hasSiegeEnum = await columnExists('Utilisateur', 'siege')
  const hasSiegeId = await columnExists('Utilisateur', 'siege_id')

  if (!hasSiegeEnum && hasSiegeId) {
    console.log('  [i] Migration deja faite (siege_id existe, siege absent)')
    return
  }

  if (!hasSiegeEnum && !hasSiegeId) {
    console.log('  [i] Aucune colonne siege trouvee, prisma db push gerera la suite')
    return
  }

  const isEnum = await columnIsEnum('Utilisateur', 'siege')
  if (!isEnum) {
    console.log("  [i] La colonne siege existe mais n'est pas un enum, skip")
    return
  }

  console.log('  [*] Migration en cours...')

  const siegeData = await prisma.$queryRawUnsafe(`
    SELECT siege, COUNT(*) as cnt FROM \`Utilisateur\` GROUP BY siege
  `)
  console.log('  [i] Repartition actuelle des sieges :')
  for (const row of siegeData) {
    console.log(`     ${row.siege}: ${Number(row.cnt)} utilisateur(s)`)
  }

  if (!hasSiegeId) {
    console.log('  [*] Ajout de la colonne siege_id...')
    await prisma.$executeRawUnsafe(
      'ALTER TABLE `Utilisateur` ADD COLUMN `siege_id` INT NOT NULL DEFAULT 1'
    )
  }

  console.log('  [*] Mapping siege -> siege_id...')
  await prisma.$executeRawUnsafe(`
    UPDATE \`Utilisateur\` SET \`siege_id\` = CASE \`siege\`
      WHEN 'ORAN' THEN 1
      WHEN 'ALGER' THEN 2
      WHEN 'CONSTANTINE' THEN 3
      ELSE 1
    END
  `)

  const mappedData = await prisma.$queryRawUnsafe(`
    SELECT siege_id, COUNT(*) as cnt FROM \`Utilisateur\` GROUP BY siege_id
  `)
  console.log('  [i] Repartition apres mapping :')
  for (const row of mappedData) {
    const siegeName = { 1: 'ORAN', 2: 'ALGER', 3: 'CONSTANTINE' }[Number(row.siege_id)] || 'INCONNU'
    console.log(`     siege_id=${row.siege_id} (${siegeName}): ${Number(row.cnt)} utilisateur(s)`)
  }

  console.log('  [*] Suppression de l ancienne colonne siege...')
  await prisma.$executeRawUnsafe('ALTER TABLE `Utilisateur` DROP COLUMN `siege`')

  console.log('  [ok] Utilisateur.siege migre vers siege_id')
}

async function step4_migrateSessionSiege() {
  console.log('\n[4/5] Migration Session.siege -> siege_id')

  const hasSiegeEnum = await columnExists('Session', 'siege')
  const hasSiegeId = await columnExists('Session', 'siege_id')

  if (!hasSiegeEnum && hasSiegeId) {
    console.log('  [i] Migration deja faite')
    return
  }

  if (!hasSiegeEnum && !hasSiegeId) {
    console.log('  [i] Aucune colonne siege, prisma db push gerera la suite')
    return
  }

  const isEnum = await columnIsEnum('Session', 'siege')
  if (!isEnum) {
    console.log("  [i] La colonne siege n'est pas un enum, skip")
    return
  }

  console.log('  [*] Migration en cours...')

  const siegeData = await prisma.$queryRawUnsafe(`
    SELECT siege, COUNT(*) as cnt FROM \`Session\` GROUP BY siege
  `)
  console.log('  [i] Repartition actuelle des sessions :')
  for (const row of siegeData) {
    console.log(`     ${row.siege}: ${Number(row.cnt)} session(s)`)
  }

  if (!hasSiegeId) {
    await prisma.$executeRawUnsafe(
      'ALTER TABLE `Session` ADD COLUMN `siege_id` INT NOT NULL DEFAULT 1'
    )
  }

  await prisma.$executeRawUnsafe(`
    UPDATE \`Session\` SET \`siege_id\` = CASE \`siege\`
      WHEN 'ORAN' THEN 1
      WHEN 'ALGER' THEN 2
      WHEN 'CONSTANTINE' THEN 3
      ELSE 1
    END
  `)

  await prisma.$executeRawUnsafe('ALTER TABLE `Session` DROP COLUMN `siege`')
  console.log('  [ok] Session.siege migre vers siege_id')
}

async function step5_migrateSessionBudget() {
  console.log('\n[5/5] Migration Session.budget -> budget_ttc')

  const hasBudgetInt = await columnExists('Session', 'budget')
  const hasBudgetTtc = await columnExists('Session', 'budget_ttc')

  if (!hasBudgetInt && hasBudgetTtc) {
    console.log('  [i] Migration deja faite (budget_ttc existe, budget absent)')
    return
  }

  if (!hasBudgetInt && !hasBudgetTtc) {
    console.log('  [i] Aucune colonne budget, prisma db push gerera la suite')
    return
  }

  console.log('  [*] Migration en cours...')

  const budgetData = await prisma.$queryRawUnsafe(`
    SELECT id, nom, budget FROM \`Session\` WHERE budget IS NOT NULL
  `)
  if (budgetData.length > 0) {
    console.log(`  [i] ${budgetData.length} session(s) avec budget :`)
    for (const row of budgetData) {
      console.log(`     Session #${row.id} "${row.nom}": ${Number(row.budget)} DZD`)
    }
  } else {
    console.log('  [i] Aucune session avec budget renseigne')
  }

  if (!hasBudgetTtc) {
    await prisma.$executeRawUnsafe(
      'ALTER TABLE `Session` ADD COLUMN `budget_ttc` DOUBLE NULL'
    )
  }

  if (!(await columnExists('Session', 'budget_ht'))) {
    await prisma.$executeRawUnsafe(
      'ALTER TABLE `Session` ADD COLUMN `budget_ht` DOUBLE NULL'
    )
  }

  console.log('  [*] Copie budget -> budget_ttc...')
  await prisma.$executeRawUnsafe(`
    UPDATE \`Session\` SET \`budget_ttc\` = CAST(\`budget\` AS DOUBLE) WHERE \`budget\` IS NOT NULL
  `)

  console.log('  [*] Suppression de l ancienne colonne budget...')
  await prisma.$executeRawUnsafe('ALTER TABLE `Session` DROP COLUMN `budget`')

  const afterData = await prisma.$queryRawUnsafe(`
    SELECT id, budget_ttc FROM \`Session\` WHERE budget_ttc IS NOT NULL
  `)
  console.log(`  [i] Apres migration: ${afterData.length} session(s) avec budget_ttc`)

  console.log('  [ok] Session.budget migre vers budget_ttc')
}

async function main() {
  console.log(SEPARATOR)
  console.log('PRE-MIGRATION HENKEL-APP')
  console.log(SEPARATOR)

  const userCountBefore = await getCount('Utilisateur')
  const sessionCountBefore = await getCount('Session')
  const formationCountBefore = await getCount('Formation')
  const mobiliteCountBefore = await getCount('Mobilite')

  console.log('\nEtat avant migration :')
  console.log(`   Utilisateurs: ${userCountBefore}`)
  console.log(`   Sessions: ${sessionCountBefore}`)
  console.log(`   Formations: ${formationCountBefore}`)
  console.log(`   Mobilites: ${mobiliteCountBefore}`)

  if (userCountBefore === -1) {
    console.log('\n[!] Tables principales absentes -> nouvelle base de donnees')
    console.log('    Rien a migrer, prisma db push creera tout.')
    console.log(SEPARATOR)
    return
  }

  await step1_createSiegeTable()
  await step2_createCategorieTable()
  await step3_migrateUtilisateurSiege()
  await step4_migrateSessionSiege()
  await step5_migrateSessionBudget()

  console.log('\n' + SEPARATOR)
  console.log('VERIFICATION FINALE')
  console.log(SEPARATOR)

  const userCountAfter = await getCount('Utilisateur')
  const sessionCountAfter = await getCount('Session')
  const formationCountAfter = await getCount('Formation')
  const mobiliteCountAfter = await getCount('Mobilite')

  console.log(`   Utilisateurs: ${userCountBefore} -> ${userCountAfter}`)
  console.log(`   Sessions: ${sessionCountBefore} -> ${sessionCountAfter}`)
  console.log(`   Formations: ${formationCountBefore} -> ${formationCountAfter}`)
  console.log(`   Mobilites: ${mobiliteCountBefore} -> ${mobiliteCountAfter}`)

  const checks = [
    { name: 'Utilisateurs', before: userCountBefore, after: userCountAfter },
    { name: 'Sessions', before: sessionCountBefore, after: sessionCountAfter },
    { name: 'Formations', before: formationCountBefore, after: formationCountAfter },
    { name: 'Mobilites', before: mobiliteCountBefore, after: mobiliteCountAfter },
  ]

  let hasError = false
  for (const check of checks) {
    if (check.before !== check.after) {
      console.error(`\n[error] ALERTE: ${check.name} count mismatch! ${check.before} -> ${check.after}`)
      hasError = true
    }
  }

  if (hasError) {
    throw new Error('PERTE DE DONNEES DETECTEE ! Restaurez le backup immediatement !')
  }

  console.log('\n[ok] AUCUNE PERTE DE DONNEES - Pre-migration terminee avec succes !')
  console.log(SEPARATOR + '\n')
}

main()
  .catch((error) => {
    console.error('\n[error] PRE-MIGRATION ECHOUEE:', error.message)
    console.error('[hint] Restaurez le backup de la base de donnees !')
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
