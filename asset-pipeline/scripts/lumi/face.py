"""Lumi, landmark di permukaan kepala. Kelopak dan iris berbagi deformasi."""
from math import cos, sin, sqrt, exp, pi
from geometry import TAU, V

CENTRE = 1.635
HEAD = 'Head'


def profile(y):
    t = (y-CENTRE)/.438
    a = max(.0001, 1-abs(t)**2.27)**.5
    cheek = exp(-((t+.41)/.32)**2)
    return .435*a*(1+.032*cheek-.038*max(0, -t)), .408*a, .038*cheek


def front(x, y):
    w, d, z = profile(y)
    return z+d*sqrt(max(.001, 1-(x/w)**2))


def head(b):
    def surface(u, v):
        y = CENTRE+.438*sin((v-.5)*3.095)
        w, d, z = profile(y)
        return w*sin(u*TAU), y, z+d*cos(u*TAU)
    def cheeks(p, u, v):
        x, y, z = p
        f = exp(-((y-1.49)/.115)**2)
        return x*(1+.048*f), y, z+.012*f*abs(x)*2
    def chin(p, u, v):
        x, y, z = p
        a = max(0, (1.45-y)/.26)
        return x*(1-.1*a), y-.032*a, z
    b.grid('Skin', HEAD, max(34, b.detail(56)), max(22, b.detail(36)), surface, caps=True,
           label='Face', keys={'ID_Chin': chin, 'CheekPuff': cheeks,
           'CheekRaise': lambda p, u, v: (p.x, p.y+.012*exp(-((p.y-1.47)/.09)**2)*abs(p.x), p.z)})
    for s in [-1, 1]:
        b.puff('Skin', HEAD, (s*.425, 1.542, -.005), (.083, .111, .064), 20, label='Ears')
        b.puff('Ear', HEAD, (s*.451, 1.543, .042), (.043, .063, .016), 16)
        for x, y, size in [(.243, 1.468, .009), (.284, 1.487, .007), (.272, 1.451, .006)]:
            b.puff('Freckle', HEAD, (s*x, y, front(x, y)+.004), (size, size*.84, size), 8)
        eye(b, s)
    b.loft('Skin', HEAD, [(1.439, 0, .435, .013, .008), (1.449, 0, .442, .043, .026),
                         (1.47, 0, .446, .052, .037), (1.493, 0, .441, .046, .033),
                         (1.518, 0, .427, .029, .023), (1.546, 0, .409, .012, .011)],
           20, label='Nose', keys={'ID_Nose': lambda p, u, v: (p.x*1.14, p.y, p.z+.007)})
    mouth(b)


def eye(b, s):
    cx, cy = s*.172, 1.597
    suffix = 'L' if s == 1 else 'R'
    def shape(x, y, z):
        return x, y, front(x, y)+z
    def change(p, scale=1., shift=0., dx=0., dy=0.):
        x, y, z = p
        h = y-cy
        return shape(x+dx, cy+h*scale+shift+dy, z-front(x,y))
    shared = {'Blink_'+suffix: lambda p, u, v: shape(p.x, cy-.024+(p.y-cy)*.008, -.014),
              'Squint': lambda p, u, v: change(p, .66, .007),
              'Wide': lambda p, u, v: change(p, 1.09),
              'ID_Spacing': lambda p, u, v: change(p, dx=.011*s),
              'ID_Eye': lambda p, u, v: change(p, .89, dx=.052*(p.x-cx))}
    def disk(mat, rx, ry, dx, dy, depth, gaze=False, n=28):
        def point(u, v):
            r = .002+.998*v
            x, y = dx+r*rx*cos(TAU*u), dy+r*ry*sin(TAU*u)
            return shape(cx+x, cy+y, depth*.67+.018*(1-(x/.116)**2-(y/.111)**2))
        keys = dict(shared)
        if gaze:
            for direction, x, y in [('Right',.019,0),('Left',-.019,0),('Up',0,.016),('Down',0,-.016)]:
                keys['Look'+direction] = lambda p, u, v, x=x, y=y: change(p, dx=x, dy=y)
        # v goes outside-in so the face normal points towards +Z.
        b.grid(mat, HEAD, max(12, b.detail(n)), 4 if n>16 else 2, lambda u,v:point(u,1-v),
               keys=keys, label='Eyes')
    disk('Light',.113,.108,0,0,.011)
    disk('Lash',.085,.097,-s*.009,.004,.016,True)
    disk('Iris',.076,.086,-s*.009,.002,.021,True)
    disk('Pupil',.056,.068,-s*.009,.011,.027,True)
    disk('Light',.026,.026,-s*.009-.026,.046,.034,True,16)
    disk('Light',.011,.011,-s*.009+.035,-.026,.034,True,12)
    # Line visible as a rounded lid even at full closure.
    def lid(u, v):
        a = .055+(pi-.11)*u
        x = -.118*cos(a)
        y = .105*sin(a)+.006+s*x*.043
        return shape(cx+x, cy+y+(v-.48)*(.006+.014*sin(a)), .017)
    shared=dict(shared)
    shared['Blink_'+suffix] = lambda p,u,v: shape(p.x,cy-.024-.014*sin(pi*u)+(v-.5)*.012,.033)
    b.grid('Lash', HEAD, max(14,b.detail(24)), 2, lid, wrap=False, keys=shared, label='Lids')
    def brow(u, v):
        a = pi*u
        return shape(cx+s*(2*u-1)*.104, 1.756+.031*sin(a)-.017*u+(v-.5)*(.007+.027*sin(a)**.5), .015)
    brow_keys = {
        'BrowUp':lambda p,u,v:change(p, dy=.038), 'BrowDown':lambda p,u,v:change(p,dy=-.027),
        'BrowInner':lambda p,u,v:change(p,dy=.032*(1-u)),
        'ID_Brow':lambda p,u,v:change(p,dy=.019*sin(pi*u)),
        'ID_Arch':lambda p,u,v:change(p,dy=.034*(u-.5))}
    b.grid('Hair', HEAD, 16, 2, lambda u,v:brow(u, v if s>0 else 1-v), wrap=False, keys=brow_keys, label='Brows')


def mouth(b):
    def point(u, v, width=1, height=1, smile=0, depth=.012):
        a = 2*u-1
        x = .108*a*width
        arch = .028*a*a+smile*a*a
        y = 1.363+arch+(v-.64)*(.003+.045*(1-abs(a)**2)**.81)*height
        return (x, y, front(x,y)+depth)
    for mat, low, high, z in [('Mouth',0,1,.012), ('Tongue',.095,.4,.016), ('Cream',.77,.98,.016)]:
        def patch(u,v,w=1,h=1,smile=0,lo=low,hi=high,offset=z):
            if mat=='Tongue': u=.13+.74*u
            if mat=='Cream': u=.095+.81*u
            return point(u,lo+(hi-lo)*v,w,h,smile,offset)
        def target(w,h,s,kind=mat,lo=low,hi=high,offset=z):
            def move(p,u,v):
                a = .13+.74*u if kind=='Tongue' else .095+.81*u if kind=='Cream' else u
                return point(a,lo+(hi-lo)*v,w,h,s,offset)
            return move
        keys={'Smile':target(1.1,1.12,.017),'Open':target(.95,1.84,-.006),
              'Closed':target(.94,.12,-.008),'Round':target(.53,1.23,-.021),
              'WideMouth':target(1.18,.88,0),'ID_Lips':target(.91,.87,.002),
              'JawOpen':target(1,1.35,-.002)}
        for side, sign in [('Left',1),('Right',-1)]:
            keys['Smile'+side]=lambda p,u,v,s=sign:(p.x,p.y+max(0,s*p.x)*.135,p.z)
        b.grid(mat, HEAD, max(16,b.detail(26)), 5, patch, wrap=False, keys=keys, label='Smile')
