import personajes2 as P
def medir(q):
    im=P.frente(q,S=2); a=im.getchannel('A'); w,h=im.size
    rows=[y for y in range(h) if any(a.getpixel((x,y)) for x in range(w))]
    top,bot=rows[0],rows[-1]
    def ancho(y):
        xs=[x for x in range(w) if a.getpixel((x,y))]; return (xs[-1]-xs[0]+1) if xs else 0
    # mentón: fila más angosta entre 60 y 100 desde arriba
    cuello=min(range(top+60,top+100),key=ancho)
    cab=max(ancho(y) for y in range(top,cuello))
    hom=max(ancho(y) for y in range(cuello,cuello+30))
    return bot-top+1, cuello-top, cab, hom
for q in ('nikola','jugador'): print(q, medir(q))
