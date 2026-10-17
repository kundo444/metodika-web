import pikepdf, sys, os
pdf=pikepdf.open('/mnt/user-data/uploads/Guia_de_Identidad_Visual_METODIKA_v01_2025_Digital__1___1_.pdf')
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
seen=0
for obj in pdf.objects:
    try:
        if isinstance(obj,pikepdf.Dictionary) and obj.get('/Type')=='/FontDescriptor':
            name=str(obj.get('/FontName')).lstrip('/')
            for key,ext in (('/FontFile2','ttf'),('/FontFile3','cff'),('/FontFile','pfb')):
                if key in obj:
                    data=obj[key].read_bytes()
                    sub=obj[key].get('/Subtype')
                    fn=f"{out}/{name.replace('+','_')}_{obj.objgen[0]}.{ext}"
                    open(fn,'wb').write(data)
                    print(fn,len(data),sub)
                    seen+=1
    except Exception as e:
        print('err',e)
print('total',seen)
