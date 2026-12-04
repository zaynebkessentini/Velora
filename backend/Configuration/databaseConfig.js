function resolveDatabaseConfig(env = process.env) {
  const mode = env.MONGODB_MODE || 'local';
  if (!['local', 'atlas'].includes(mode)) throw new Error('MONGODB_MODE must be local or atlas');
  const uri = mode === 'atlas' ? env.MONGODB_ATLAS_URI : env.MONGODB_URI;
  if (!uri) throw new Error(mode === 'atlas' ? 'MONGODB_ATLAS_URI is required in atlas mode' : 'MONGODB_URI is required in local mode');
  if (mode === 'atlas' && !uri.startsWith('mongodb+srv://')) throw new Error('Atlas mode requires a mongodb+srv URI');
  if (!/^mongodb(?:\+srv)?:\/\//.test(uri)) throw new Error('Invalid MongoDB URI scheme');
  const dbName = env.MONGODB_DATABASE || 'velora';
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(dbName)) throw new Error('MONGODB_DATABASE must be a simple database name');
  return { mode, uri, options: { dbName, serverSelectionTimeoutMS: 5000 } };
}

module.exports = { resolveDatabaseConfig };
