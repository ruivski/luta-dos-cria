import socket,ssl,struct,hmac,hashlib,base64,time,os
def attr(t,v): return struct.pack('!HH',t,len(v))+v+b'\0'*(-len(v)%4)
def msg(at,key=None):
    tid=os.urandom(12); h=lambda n:struct.pack('!HHI',3,n,0x2112A442)+tid
    if key: at+=attr(8,hmac.new(key,h(len(at)+24)+at,hashlib.sha1).digest())
    return h(len(at))+at
def rd(s):
    b=s.recv(3000); r={};i=20
    while i+4<=len(b):
        t,l=struct.unpack('!HH',b[i:i+4]); r[t]=b[i+4:i+4+l]; i+=4+l+(-l%4)
    return hex(struct.unpack('!H',b[:2])[0]),r
now=int(time.time())
def cred(u): return u,base64.b64encode(hmac.new(b'openrelayprojectsecret',u.encode(),hashlib.sha1).digest()).decode()
C={'hmac':cred(str(now+86400)),'hmac:nome':cred(f'{now+3600}:cria'),'fixa':('openrelayproject','openrelayproject')}
for H in ('staticauth.openrelay.metered.ca','openrelay.metered.ca'):
  try: print(H,socket.gethostbyname_ex(H)[2])
  except Exception as e: print(H,'DNS',e); continue
  for mode,port in (('udp',80),('udp',443),('tcp',80),('tcp',443),('tls',443)):
    for cn,(user,pw) in C.items():
      try:
        s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM if mode=='udp' else socket.SOCK_STREAM); s.settimeout(4); s.connect((H,port))
        if mode=='tls': s=ssl.create_default_context().wrap_socket(s,server_hostname=H)
        base=attr(0x19,b'\x11\0\0\0'); t0=time.time(); s.sendall(msg(base)); t,a=rd(s); ms=int((time.time()-t0)*1000); realm,nonce=a[0x14],a[0x15]
        k=hashlib.md5(user.encode()+b':'+realm+b':'+pw.encode()).digest()
        s.sendall(msg(base+attr(6,user.encode())+attr(0x14,realm)+attr(0x15,nonce),k)); t,a=rd(s); e=a.get(9)
        print(H,mode,port,cn,'RELAY OK' if 0x16 in a else ('erro',e and e[2]*100+e[3],e and e[4:]),ms,'ms')
      except Exception as x: print(H,mode,port,cn,'FALHA',repr(x)[:90]); break
