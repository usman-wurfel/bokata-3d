import sys; sys.path.insert(0,'/home/claude/asli/gen'); from bl import *; from people import *; import time, pickle, os
O='/home/claude/asli/out/people/'; os.makedirs(O,exist_ok=True)
V=dict(
 munda=dict(pose_='fly',head='hair',vest=True), topi=dict(pose_='fly',head='topi'), baba=dict(pose_='fly',age='old',head='pagri',weight='max',vest=True), saada=dict(pose_='fly',head='hair'),
 baji=dict(pose_='fly',sex='female',head='dupatta',length=-4.0,flare=1.4), larki=dict(pose_='fly',sex='female',head='long',length=-4.0,flare=1.4), bacha=dict(pose_='fly',age='child',head='hair',kid=1), 
 s_cheer=dict(pose_='cheer',head='hair'), s_cheer2=dict(pose_='cheer',head='topi',vest=True), s_point=dict(pose_='point',head='pagri'), s_stand=dict(pose_='stand',head='hair',vest=True), s_hold=dict(pose_='hold',head='topi'),
 s_baji=dict(pose_='stand',sex='female',head='dupatta',length=-4.0,flare=1.4), s_baji2=dict(pose_='point',sex='female',head='dupatta',length=-4.0,flare=1.4), s_bacha=dict(pose_='cheer',age='child',head='hair',kid=1), s_bacha2=dict(pose_='point',age='child',head='topi',kid=1))
want=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else list(V)
for n in want or V:
    reset(); t=time.time()
    try: p=person(**V[n]); pickle.dump(p,open(O+n+'.pkl','wb')); print('OK',n,sum(len(q[2]) for q in p['parts']),'faces',round(time.time()-t),'s',flush=True)
    except Exception as e: import traceback; traceback.print_exc(); print('FAIL',n,e,flush=True)
