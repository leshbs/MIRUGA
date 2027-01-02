"""Run against the disposable fixture database, never production."""
import subprocess
import time

BASE = ['psql', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1', '-h', '127.0.0.1', '-p', '55439', '-U', 'postgres', '-d', 'postgres']
OWNER_A = '00000000-0000-0000-0000-000000000001'
OWNER_B = '00000000-0000-0000-0000-000000000002'

def query(sql):
    return subprocess.run(BASE + ['-c', sql], text=True, capture_output=True, timeout=20)

def parallel(sql1, sql2):
    first = subprocess.Popen(BASE + ['-c', sql1], text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    time.sleep(0.7)
    start = time.monotonic()
    second = subprocess.Popen(BASE + ['-c', sql2], text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    out1, err1 = first.communicate(timeout=15)
    out2, err2 = second.communicate(timeout=15)
    elapsed = time.monotonic() - start
    return (first.returncode,out1,err1),(second.returncode,out2,err2),elapsed

def tx(uid, statement, delay=False):
    return f"BEGIN; SET LOCAL ROLE authenticated; SELECT set_config('request.jwt.claim.sub','{uid}',true); {statement}; " + ("SELECT pg_sleep(3); " if delay else "") + "COMMIT;"

p1="SELECT public.decide_proposal('10000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000001',1,'approve','uji persaingan','race-1')"
p2="SELECT public.decide_proposal('10000000-0000-0000-0000-000000000001','40000000-0000-0000-0000-000000000002',1,'approve','uji persaingan','race-2')"
a,b,seconds=parallel(tx(OWNER_A,p1,True),tx(OWNER_A,p2))
assert a[0]==0, a
assert b[0]!=0 and 'INSUFFICIENT_STOCK' in b[2], b
assert seconds>1.5, f'No lock overlap observed ({seconds:.2f}s)'
check=query("select reserved, (select count(*) from public.reservations where released_at is null) from public.stock_balances where business_id='10000000-0000-0000-0000-000000000001' and partner_id is null")
assert check.returncode==0 and check.stdout.strip()=='8|1', (check.stdout,check.stderr)
print('Concurrent approvals: one success, one insufficient stock; reservation = 8/10.')

sale="SELECT public.submit_sales('10000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000003','30000000-0000-0000-0000-000000000002',(now() at time zone 'Asia/Jakarta')::date,2,'same-retry-key')"
a,b,seconds=parallel(tx(OWNER_B,sale,True),tx(OWNER_B,sale))
assert a[0]==0 and b[0]==0, (a,b)
assert seconds>1.5, f'No idempotency lock overlap observed ({seconds:.2f}s)'
check=query("select quantity, (select count(*) from public.sales_reports where business_id='10000000-0000-0000-0000-000000000002') from public.stock_balances where partner_id='20000000-0000-0000-0000-000000000003'")
assert check.returncode==0 and check.stdout.strip()=='10|1', (check.stdout,check.stderr)
print('Concurrent duplicate sale: both succeeded, one report and one stock deduction.')
