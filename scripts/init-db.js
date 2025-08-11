#!/usr/bin/env node

/**
 * Script d'initialisation de la base de données Supabase pour ConseilIA
 * Utilise l'API REST de Supabase pour exécuter les scripts SQL
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Configuration Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Variables d\'environnement manquantes:');
  console.error('   NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl ? '✓' : '❌');
  console.error('   SUPABASE_SERVICE_ROLE_KEY:', supabaseServiceKey ? '✓' : '❌');
  console.error('\nVeuillez configurer vos variables d\'environnement dans .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function executeSqlFile(fileName, description) {
  try {
    console.log(`\n📄 Exécution: ${description}...`);
    
    const sqlPath = path.join(__dirname, '..', 'database', fileName);
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');
    
    // Split the SQL into individual statements
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));
    
    console.log(`   Trouvé ${statements.length} instructions SQL`);
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        try {
          const { error } = await supabase.rpc('exec_sql', { sql_statement: statement + ';' });
          if (error) {
            // Try direct query for simpler statements
            const { error: directError } = await supabase
              .from('_supabase_sql_temp')
              .select('1')
              .limit(1);
            
            if (error.message.includes('function exec_sql') || error.code === '42883') {
              console.log(`   ⚠️  RPC non disponible, utilisation de l'approche alternative...`);
              // For schema creation, we'll need to execute via the dashboard
              console.log(`   📋 Veuillez exécuter ce SQL manuellement dans le dashboard Supabase:`);
              console.log(`   ${statement.substring(0, 100)}...`);
            } else {
              throw error;
            }
          } else {
            console.log(`   ✓ Instruction ${i + 1}/${statements.length} exécutée`);
          }
        } catch (statementError) {
          console.error(`   ❌ Erreur instruction ${i + 1}:`, statementError.message);
          if (statementError.message.includes('already exists')) {
            console.log(`   ℹ️  L'objet existe déjà, on continue...`);
          } else {
            throw statementError;
          }
        }
      }
    }
    
    console.log(`   ✅ ${description} - Terminé`);
    
  } catch (error) {
    console.error(`   ❌ Erreur lors de l'exécution de ${fileName}:`, error.message);
    return false;
  }
  
  return true;
}

async function testConnection() {
  try {
    console.log('🔗 Test de connexion à Supabase...');
    const { data, error } = await supabase.from('_supabase_migrations').select('*').limit(1);
    
    if (error && !error.message.includes('does not exist')) {
      throw error;
    }
    
    console.log('✅ Connexion à Supabase réussie');
    return true;
  } catch (error) {
    console.error('❌ Erreur de connexion:', error.message);
    return false;
  }
}

async function checkTables() {
  try {
    console.log('\n🔍 Vérification des tables existantes...');
    
    // Check if our tables exist
    const { data, error } = await supabase
      .from('sectors')
      .select('count')
      .limit(1);
    
    if (!error) {
      console.log('✅ Les tables semblent déjà exister');
      return true;
    } else if (error.code === '42P01') { // Table doesn't exist
      console.log('📋 Les tables n\'existent pas encore');
      return false;
    } else {
      throw error;
    }
  } catch (error) {
    console.log('📋 Les tables n\'existent pas encore ou erreur:', error.message);
    return false;
  }
}

async function main() {
  console.log('🚀 Initialisation de la base de données ConseilIA\n');
  
  // Test connection
  if (!(await testConnection())) {
    return;
  }
  
  // Check if tables already exist
  const tablesExist = await checkTables();
  
  if (tablesExist) {
    console.log('\n✅ La base de données semble déjà initialisée');
    console.log('   Pour réinitialiser, supprimez les tables manuellement dans le dashboard Supabase');
    return;
  }
  
  console.log('\n📋 Les tables doivent être créées manuellement via le dashboard Supabase:');
  console.log('   1. Allez sur https://supabase.com/dashboard');
  console.log('   2. Sélectionnez votre projet');
  console.log('   3. Allez dans "SQL Editor"');
  console.log('   4. Copiez et exécutez le contenu de database/schema.sql');
  console.log('   5. Puis exécutez database/sample-data.sql pour les données de test');
  
  console.log('\n📁 Fichiers SQL à exécuter:');
  console.log('   - database/schema.sql (structure des tables)');
  console.log('   - database/sample-data.sql (données de démonstration)');
  
  console.log('\n🎯 Une fois terminé, vous pourrez:');
  console.log('   - Créer un compte sur http://localhost:3002');
  console.log('   - Vous connecter avec Google OAuth');
  console.log('   - Accéder au dashboard');
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { executeSqlFile, testConnection };
