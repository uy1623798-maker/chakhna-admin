const esbuild=require('esbuild')
for(const name of ['admin','pickup']){
 esbuild.buildSync({entryPoints:['src/'+name+'.jsx'],outfile:'public/'+name+'.js',bundle:true,minify:true,legalComments:'inline',define:{'process.env.NODE_ENV':'"production"'}})
}
