import base64,json,re,os
S='../site/'
html=open(S+'index.html',encoding='utf8').read()
css=open(S+'style.css',encoding='utf8').read()
R=lambda fs:''.join(open(S+f,encoding='utf8').read()+chr(10) for f in fs)
js=R(['i18n.js','data.js','data_extra.js','data-en.js','data_extra-en.js','subphotos.js','mapdata.js'])
app=R(['app.js','features.js','deep.js','wissen.js','neu.js','wiki-data.js','wiki.js','knots-data.js','knot-art.js','knots.js','builder-data.js','builder-data-en.js','builder2d.js','builder.js'])
used=set(re.findall(r'"((?:ins|fly|sub)_[a-z0-9\-_]+\.jpg)"',js+open(S+'deep.js',encoding='utf8').read()))
img={f:'data:image/jpeg;base64,'+base64.b64encode(open(S+'fotos/'+f,'rb').read()).decode() for f in sorted(used)}
app=app.replace('const photo = f => "fotos/" + f;','const photo = f => __IMG[f];')
pre='const __IMG='+json.dumps(img,separators=(',',':'))+';\n'
html=re.sub(r'<link rel="stylesheet" href="style\.css\?v=\d+">',lambda m:'<style>\n'+css+'\n</style>',html)
html=re.sub(r'<script src="i18n\.js\?v=\d+"></script>.*?<script src="builder\.js\?v=\d+"></script>',lambda m:'<script>\n'+pre+js+app+'\n</script>',html,flags=re.S)
out='../Entomologie_Fliegenfischer.html'
open(out,'w',encoding='utf8').write(html)
print(len(img),'imgs',os.path.getsize(out)//1024,'KB')
