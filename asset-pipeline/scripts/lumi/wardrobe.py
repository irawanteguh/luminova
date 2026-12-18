"""Skinned clothing and socket-bound trims authored in skeleton rest space."""
from math import sin, cos, pi
from form import SIDES, torso, badge, hair, outfit, shoes
from geometry import TAU
from rig import SOCKETS

NAMES={
    'base':['Lumi Orbit'],
    'hair':['Jambul angin','Belah awan','Keriting kapas','Bob kelopak','Dua kuncir','Sanggul orbit'],
    'outfit':['Penjelajah bintang','Penjaga hutan','Pelukis pelangi','Pemandu senja'],
    'shoes':['Sneaker komet','Bot rimba','Sepatu pastel'],
    'trim':['Kacamata','Ransel bintang','Jepit bunga','Gelang orbit','Tongkat cahaya','Pin pelangi'],
}
MOUNTS=['Face','Back','Head','Wrist_R','Hand_L','Chest']


def hairstyle(b,style):
    if not style:
        hair(b)
        return
    def shell(u,v):
        a=u*TAU
        line=.52*max(0,cos(a))**2-.064-.81*max(0,-cos(a))+.034*cos(4*a)
        angle=line+(1.54-line)*v
        r=cos(angle)*(1+.018*cos(11*a+v))
        return .48*sin(a)*r,1.647+.51*sin(angle),-.023+.47*cos(a)*r
    b.grid('Hair','Head',b.detail(48),b.detail(17),shell,caps=True)
    def lock(path,radii):
        b.sweep('Hair','Head',path,radii,14,14,.83)
    for s,_ in SIDES:
        lock([(s*.18,2.068,.15),(s*.34,1.97,.206),(s*.431,1.773,.109),(s*.416,1.567,.117)],
             [.068,.115,.082,.008])
        if style in (1,4,5):
            lock([(-.14,2.018,.255),(s*.166,1.99,.34),(s*.32,1.914,.264),(s*.413,1.8,.165)],
                 [.045,.11,.082,.006])
    if style==1:
        lock([(-.214,1.984,.274),(-.087,1.97,.361),(.162,1.937,.358),(.332,1.874,.243)],
             [.06,.107,.086,.011])
        lock([(-.21,2.014,.187),(-.025,2.114,.173),(.259,2.045,.127),(.348,1.974,.062)],
             [.025,.092,.071,.006])
    if style==2:
        for row,n in [(0,13),(1,10),(2,6)]:
            for i in range(n):
                a=TAU*(i+.5*row)/n
                r=.418-.103*row
                h=1.716+.23*max(0,cos(a))+.173*row
                size=.122+.028*sin(i+row*1.83)**2
                b.puff('Hair','Head',(sin(a)*r,h,cos(a)*r-.018),(size,size*.94,size),14)
        b.puff('Hair','Head',(0,2.134,0),(.204,.14,.23))
    if style==3:
        for i in range(-4,5):
            x=i*.077
            lock([(x*.51,2.065,.184),(x*.82,1.995,.316),(x,1.88,.387-x*x),
                  (x+.015,1.836-.041*abs(i)/4,.38-x*x)],[.035,.091,.067,.021])
        for i in range(13):
            a=1.09+(TAU-2.18)*i/12
            x,z=sin(a),cos(a)
            lock([(.28*x,1.989,.28*z),(.421*x,1.773,.429*z),(.452*x,1.451,.443*z),
                  (.386*x,1.295+.04*cos(4*a),.415*z)],[.064,.108,.112,.041])
    if style==4:
        for s,_ in SIDES:
            b.puff('Gold','Head',(s*.405,1.916,-.092),(.083,.099,.11))
            lock([(s*.409,1.906,-.1),(s*.548,1.956,-.118),(s*.648,1.796,-.143),
                  (s*.651,1.576,-.193),(s*.733,1.531,-.19)],[.05,.142,.151,.087,.007])
            lock([(s*.443,1.913,-.133),(s*.537,1.779,-.216),(s*.571,1.52,-.225),
                  (s*.633,1.445,-.235)],[.06,.124,.09,.008])
    if style==5:
        b.puff('Mint','Head',(0,2.118,-.176),(.195,.056,.19),20)
        b.puff('Hair','Head',(0,2.242,-.19),(.232,.192,.217),26)
        for i in range(7):
            a=i*TAU/7
            lock([(.132*sin(a),2.124,-.19+.132*cos(a)),(.184*sin(a+.3),2.235,-.19+.184*cos(a+.3)),
                  (.094*sin(a+.71),2.365,-.19+.094*cos(a+.71)),(0,2.419,-.19)],
                 [.045,.073,.081,.011])


def costume(b,style):
    outfit(b)
    if style==1:
        b.loft('Strap',torso,[(.658,0,0,.227,.185),(.675,0,0,.236,.191),(.715,0,0,.232,.19),(.722,0,0,.225,.181)])
        b.sweep('Strap',torso,[(-.176,1.085,.104),(-.11,.998,.153),(0,.853,.185),(.165,.701,.145)],[.032,.031,.033,.03],10,14,.42)
        b.puff('Gold','Hips',(0,.688,.192),(.043,.036,.011))
        for s,_ in SIDES:
            b.puff('Lining','Hips',(s*.221,.662,.027),(.049,.069,.085))
            b.puff('Gold','Hips',(s*.233,.677,.111),(.009,.01,.008),8)
    if style==2:
        b.loft('Lining',torso,[(.537,0,0,.232,.173),(.558,0,0,.251,.187),(.674,0,0,.237,.198),
                              (.785,0,0,.222,.181),(.883,0,0,.219,.172),(.896,0,0,.209,.165)])
        for s,_ in SIDES:
            b.sweep('Lining',torso,[(s*.109,.858,.159),(s*.128,.981,.156),(s*.153,1.092,.128),
              (s*.149,1.117,.017),(s*.142,1.039,-.116),(s*.114,.828,-.151)],[.032,.031,.03,.032,.031,.028],10,18,.43,axis=(1,0,0))
            b.puff('Gold','Spine',(s*.105,.868,.158),(.022,.022,.012),10)
        b.puff('Fabric','Spine',(0,.739,.184),(.097,.068,.026))
        for i,mat in enumerate(['Gold','Mint','Berry']):
            b.puff(mat,'Spine',((i-1)*.046,.744,.211),(.014,.014,.009),8)
    if style==3:
        def cloak(u,v):
            a=1.01+u*(TAU-2.02)
            r=.177+.193*(1-v)**.68
            return sin(a)*r, .548+.053*cos(6*a)*(1-v)+.585*v, min(.058,cos(a)*r)-.06*(1-v)
        b.grid('Lining',torso,b.detail(38),10,cloak,wrap=False)
        b.sweep('Berry','Chest',[(-.17,1.131,.062),(-.092,1.112,.167),(.074,1.1,.182),(.179,1.13,.073)],[.038,.044,.049,.032])
        b.sweep('Berry',torso,[(-.076,1.107,.174),(-.122,1.005,.168),(-.134,.908,.153),
            (-.079,.848,.174)],[.045,.052,.048,.026],10,11,.42)


def footwear(b,style):
    shoes(b)
    for s,side in SIDES:
        joint='Foot_'+side
        x=s*.148
        if style==1:
            b.loft('Shoe','Shin_'+side,[(.137,x,0,.104,.106),(.182,x,0,.113,.109),
                       (.231,x,0,.106,.105),(.273,x,0,.111,.11)])
            b.loft('Lining','Shin_'+side,[(.242,x,0,.109,.109),(.248,x,0,.121,.116),
                       (.278,x,0,.12,.116),(.289,x,0,.099,.098)])
            b.puff('Gold','Shin_'+side,(x+s*.07,.217,.087),(.028,.021,.014))
        elif style==2:
            for j in [-1,1]:
                b.puff('Berry',joint,(x+j*.028,.142,.148),(.044,.031,.023))
            b.puff('Gold',joint,(x,.146,.168),(.018,.02,.013))


def accessory(b,style):
    bone=SOCKETS[MOUNTS[style]]
    if style==0:
        for s,_ in SIDES:
            def glasses(u,v):
                a,t=TAU*u,TAU*v
                return (s*.173+(.141+.012*cos(t))*cos(a),1.596+(.134+.012*cos(t))*sin(a),
                        .486-.078*((s*.173+.141*cos(a))/.35)**2+.012*sin(t))
            b.grid('Metal',bone,32,8,glasses)
            b.sweep('Metal',bone,[(s*.313,1.614,.423),(s*.375,1.625,.315),(s*.44,1.61,.052)],[.012,.011,.012],8,10)
        b.sweep('Gold',bone,[(-.037,1.606,.487),(0,1.619,.491),(.037,1.606,.487)],[.012,.011,.012])
    if style==1:
        b.loft('Mint',bone,[(.629,0,-.217,.139,.07),(.673,0,-.223,.201,.122),
                 (.924,0,-.234,.199,.119),(1.016,0,-.215,.168,.092),(1.045,0,-.198,.111,.05)])
        b.puff('Gold',bone,(0,.795,-.325),(.138,.11,.063),18)
        for s,_ in SIDES:
            b.sweep('Strap',bone,[(s*.148,.952,-.207),(s*.187,1.083,-.081),(s*.189,1.091,.052),
                     (s*.214,.923,.073),(s*.216,.779,-.053),(s*.14,.704,-.198)],[.024,.027,.029,.028,.026,.024],10,19)
    if style==2:
        for i in range(5):
            a=i*TAU/5
            b.puff('Berry',bone,(-.323+.065*sin(a),1.907+.065*cos(a),.341+.025*sin(a)),(.046,.049,.04))
        b.puff('Gold',bone,(-.323,1.907,.387),(.041,.041,.024))
    if style==3:
        b.loft('Gold',bone,[(.649,-.416,.031,.074,.073),(.667,-.411,.025,.082,.079),(.689,-.401,.02,.073,.071)])
        b.puff('Glass',bone,(-.444,.674,.09),(.038,.033,.026),14)
    if style==4:
        b.sweep('Gold',bone,[(.39,.463,.096),(.457,.571,.102),(.653,.905,.116)],[.021,.015,.018],10,8)
        badge(b,.657,.93,.118,.12,bone)
        b.puff('Glass',bone,(.657,.93,.129),(.043,.043,.031))
    if style==5:
        for j,mat in enumerate(['Berry','Gold','Mint']):
            r=.057-.013*j
            b.sweep(mat,bone,[(-.135+r*cos(i*pi/8),.92+r*sin(i*pi/8),.151) for i in range(9)],[.008,.008,.008],7,10)
