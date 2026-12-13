import re, hashlib, os, json, shutil
SRC='/home/claude/perfect-season'
OUT='/home/claude/perfect-season/crazygames'
os.makedirs(OUT,exist_ok=True)

FIRST="Aaron Abe Adrian Alden Alvin Amos Andre Arlo Arnie Ashton Austin Barrett Beau Bennett Bert Blaine Boone Brady Brock Bryce Buck Byron Cal Calvin Cam Carlos Carson Casey Cedric Chance Chet Clay Cliff Clint Cody Colby Cole Corey Craig Curtis Dale Dalton Damon Dane Dante Darius Darnell Dax Deacon Dean Dejan Del Denny Derek Desmond Dewey Dion Dom Donnie Doug Drew Duke Dwayne Earl Eddie Eli Elliot Emmett Ernie Ezra Felix Floyd Ford Frankie Gabe Garrett Gene Gil Glenn Gordy Grady Grant Gus Hank Harlan Harvey Hector Hollis Hoyt Hugh Ike Irv Isaac Ivan Jace Jalen Jamal Jasper Jett Jody Joel Jonah Julian Kade Keenan Kendall Kirk Knox Lamar Lance Lane Leon Levi Lonnie Luca Luther Malik Marcus Marty Mason Merle Miles Milo Monty Myles Nash Ned Nico Nolan Omar Orrin Otis Owen Pablo Percy Quinn Rafael Ralph Ramon Reed Reggie Rex Rhett Rico Rocco Rollie Roman Ross Rudy Rusty Sal Sam Seth Shane Sid Silas Skip Sonny Stan Sterling Tad Terrell Theo Tito Toby Trent Troy Tyrell Vance Vic Wade Walt Wes Whit Wiley Wyatt Xavier Yancy Zane Zeke".split()
LAST="Abbott Adair Ainsley Alder Ambrose Archer Ashby Avery Bailey Banks Barlow Baxter Beacham Bell Benton Birch Blackwell Bolden Boone Bowers Bradley Brennan Brock Bronson Burke Burnett Calloway Carver Castillo Chandler Clayborne Cobb Coleman Collier Conway Copeland Corbin Crane Crawley Cruz Dalton Darby Dawes Dean Decker Dillard Dorsey Drake Dunbar Easton Ellison Emery Esposito Everly Fairbanks Farrow Fenwick Finch Fletcher Flores Ford Fowler Frost Gaines Galloway Garner Gentry Gibbs Goodwin Graves Greer Hale Halsey Hamlin Harlow Hartley Hawkins Hayes Heller Hendrix Hollis Holt Hooper Hughes Ingram Irving Jarrett Jennings Keane Keller Kemp Kincaid Knight Lacey Lambert Langley Larkin Lawson Lockhart Lowry Lyle Maddox Malone Marlowe Mathis McCrae Mercer Merritt Monroe Morrow Nash Nolan Oakley Ortega Osborne Pace Paxton Pearce Pickett Porter Prescott Quarles Radcliffe Ramsey Redding Reyes Rhodes Riggs Rollins Rowe Ruiz Rutledge Sawyer Sexton Shelby Sinclair Slade Stanton Steele Stokes Sutton Talbot Tatum Thorne Tolliver Travers Tucker Underwood Vance Vaughn Wade Waller Weston Whitfield Wilder Winslow Wolfe Yardley Yates Yoder".split()
def fake(name,salt=''):
    h=int(hashlib.sha256((salt+name).encode()).hexdigest(),16)
    return FIRST[h%len(FIRST)]+' '+LAST[(h//997)%len(LAST)]

TEAMS={
'nba':{'Celtics':'Boston Clovers','Lakers':'Los Angeles Stars','Bulls':'Chicago Stampede','Warriors':'Bay Area Tide','Spurs':'San Antonio Outlaws','Heat':'Miami Flames','Knicks':'New York Empire','76ers':'Philadelphia Liberty','Pistons':'Detroit Engines','Rockets':'Houston Comets','Bucks':'Milwaukee Elk','Suns':'Phoenix Scorch','Mavericks':'Dallas Wranglers','SuperSonics':'Seattle Rain','Thunder':'Oklahoma City Twisters','Nuggets':'Denver Peaks','Jazz':'Utah Canyons','Magic':'Orlando Gators','Cavaliers':'Cleveland Ironmen','Nets':'Brooklyn Bridges','Trail Blazers':'Portland Lumberjacks','Pacers':'Indiana Racers','Hawks':'Atlanta Peaches','Timberwolves':'Minnesota Blizzard','Clippers':'LA Surf','Raptors':'Toronto Moose','Grizzlies':'Memphis Blues','Pelicans':'New Orleans Bayou','Royals':'Cincinnati Rivermen','Kings':'Sacramento Gold','Bullets':'Baltimore Harbor','Wizards':'Washington Monuments','Hornets':'Charlotte Stingers'},
'nfl':{'Packers':'Green Bay Northmen','Browns':'Cleveland Hounds','Jets':'New York Skyliners','Steelers':'Pittsburgh Forge','Cowboys':'Dallas Stallions','Dolphins':'Miami Barracudas','Raiders':'Las Vegas Bandits','Vikings':'Minnesota Lumberjacks','Oilers':'Houston Gushers','49ers':'San Francisco Miners','Bears':'Chicago Bison','Giants':'New York Knights','Chargers':'LA Lightning','Washington':'Washington Sentinels','Rams':'LA Bighorns','Bengals':'Cincinnati Stripes','Bills':'Buffalo Herd','Lions':'Detroit Prowlers','Jaguars':'Jacksonville Gators','Chiefs':'Kansas City Plainsmen','Patriots':'New England Minutemen','Colts':'Indianapolis Racers','Ravens':'Baltimore Crows','Eagles':'Philadelphia Bells','Seahawks':'Seattle Ospreys','Titans':'Tennessee Rivermen','Buccaneers':'Tampa Bay Corsairs','Cardinals':'Arizona Scorpions','Falcons':'Atlanta Phoenix','Saints':'New Orleans Krewe','Panthers':'Carolina Pumas','Texans':'Houston Drillers','Broncos':'Denver Mustangs'},
'mlb':{'Yankees':'New York Monarchs','Red Sox':'Boston Brahmins','Dodgers':'Los Angeles Palms','Giants':'San Francisco Fog','Cardinals':'St. Louis Arches','Reds':'Cincinnati Stokers','Athletics':'Oakland Gold','Braves':'Atlanta Hammers','Mariners':'Seattle Sound','Astros':'Houston Orbiters','Cubs':'Chicago Grays','Angels':'Anaheim Saints','Tigers':'Detroit Motors','Pirates':'Pittsburgh Ironmen','Orioles':'Baltimore Clippers','Blue Jays':'Toronto Loons','Diamondbacks':'Arizona Gila','Phillies':'Philadelphia Quakers','Rangers':'Texas Lone Stars','Mets':'New York Gothams','Royals':'Kansas City Crowns','Twins':'Minnesota Bluefins','Brewers':'Milwaukee Hops'},
'nhl':{'Canadiens':'Montreal Hivers','Blackhawks':'Chicago Blizzard','Bruins':'Boston Ironsides','Flyers':'Philadelphia Liberty','Islanders':'Long Island Gulls','Oilers':'Edmonton Prospectors','Penguins':'Pittsburgh Puffins','Red Wings':'Detroit Axles','Avalanche':'Colorado Summit','Devils':'New Jersey Shore','Rangers':'New York Brownstones','Stars':'Dallas Comets','Capitals':'Washington Eagles','Kings':'Los Angeles Monarchs','Lightning':'Tampa Bay Stingrays','Maple Leafs':'Toronto Oaks','Sabres':'Buffalo Snowbirds','Flames':'Calgary Broncs','Sharks':'San Jose Orcas','Panthers':'Florida Manatees','Golden Knights':'Vegas Highrollers'}}

USED={}
def conv(sport):
    s=open(f'{SRC}/{sport}.html').read()
    T=TEAMS[sport]
    i=s.index('const RAW={'); j=s.index('\n};',i)+3
    R=json.loads(s[i+len('const RAW='):j-1].replace('\n',''))  # keys/values are JSON strings
    sep=',' if sport=='nba' else ':'
    out={}
    for k,v in R.items():
        team,dec=k.split('|')
        nt=T[team]
        ps=[]
        for p in v.split(';'):
            a=p.split(sep)
            pos=a[1]
            if pos=='DEF': a[0]=nt.split(' ')[-1]+' Defense'
            else:
                real=a[0];salt=sport;f=fake(real,salt);n=0
                while USED.get(sport+f,real)!=real: n+=1;f=fake(real,salt+str(n))
                USED[sport+f]=real;a[0]=f
            ps.append(sep.join(a))
        out[f'{nt}|{dec}']=';'.join(ps)
    raw='const RAW={\n'+',\n'.join(f'{json.dumps(k)}:{json.dumps(v)}' for k,v in out.items())+'\n};'
    s=s[:i]+raw+s[j:]
    # colors keyed by new names
    ci=s.index('const COL={'); cj=s.index('};',ci)+2
    col=json.loads(re.sub(r'([{,])\s*([A-Za-z0-9]+)\s*:',r'\1"\2":',s[ci+len('const COL='):cj-1]).replace("“","\"").replace("”","\""))
    col2={T[t]:c for t,c in col.items() if t in T}
    s=s[:ci]+'const COL='+json.dumps(col2)+';'+s[cj:]
    # everything free, no payments/online
    s=s.replace("const isPro=()=>{try{return localStorage.getItem('pss-pro')==='1'}catch(e){return false}};","const isPro=()=>true;")
    s=s.replace("if(!EMBED)$('postRow').style.display='none';","$('postRow').style.display='none';")
    s=s.replace('<small>PRO</small>','')
    s=re.sub(r'<div id="proBox" hidden>.*?</div>','<div id="proBox" hidden><button class="x" id="proX">OK</button></div>',s,flags=re.S)
    s=s.replace('Pro sport. ','')
    s=re.sub(r'<meta name="claude:search" content="[^"]*">','',s)
    s=s.replace('MLB franchise','baseball franchise').replace('NHL franchise','hockey franchise').replace('NFL franchise','football franchise')
    s=s.replace('"LA Clippers","LA Lakers"','"LA North","LA South"').replace('"LA Chargers","LA Rams"','"LA North","LA South"')
    s=s.replace("'NBA Finals'","'Finals'")
    a0=s.find("{const a=document.querySelector('#proBox a')")
    if a0>=0:
        a1=s.index("encodeURIComponent(uid)}}",a0)+len("encodeURIComponent(uid)}}")
        s=s[:a0]+s[a1:]
    assert "querySelector('#proBox a')" not in s, sport
    assert 'isPro=()=>true' in s, sport
    return s, len(out), sum(len(v.split(';')) for v in out.values())

for sp in ('nba','nfl','mlb','nhl'):
    s,n,p=conv(sp); open(f'{OUT}/{sp}.html','w').write(s); print(sp,n,'combos',p,'players')

idx=open(f'{SRC}/index.html').read()
# strip to a games-only shell
idx=re.sub(r'<link rel="manifest"[^>]*>\n|<meta name="apple-mobile-web-app[^>]*>\n|<meta name="mobile-web-app-capable"[^>]*>\n|<link rel="apple-touch-icon"[^>]*>\n|<meta name="google-site[^>]*>\n','',idx)
idx=re.sub(r'<meta name="claude:search" content="[^"]*">','',idx)
idx=re.sub(r'<meta property="og:[^>]*>\n?|<link rel="canonical"[^>]*>\n?|<meta name="description"[^>]*>\n?','',idx)
idx=re.sub(r'\n <button data-g="online".*?</button>','',idx,flags=re.S)
idx=re.sub(r'<div id="ios" role="status">.*?</div>\n','',idx,flags=re.S)
idx=re.sub(r'<style>\n#online\{.*?</style>\n<div class="view" id="online" hidden>.*?\n</div>\n\n','',idx,flags=re.S)
idx=re.sub(r'<script src="https://cdn.jsdelivr.net/npm/@supabase[^<]*</script>\n','',idx)
shell_js="""<script>
{
const $=id=>document.getElementById(id);
const VIEWS=['nba','nfl','mlb','nhl'];
const show=g=>{for(const b of document.querySelectorAll('nav button[data-g]')){const on=b.dataset.g===g;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}for(const v of VIEWS)$(v).hidden=v!==g;const f=$(g);if(!f.getAttribute('src'))f.src=g+'.html';try{localStorage.setItem('ps-cg-game',g)}catch(e){}};
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button[data-g]');if(b)show(b.dataset.g)};
let start='nba';try{start=localStorage.getItem('ps-cg-game')||'nba'}catch(e){}if(!VIEWS.includes(start))start='nba';
show(start);
}
</script>"""
k=idx.rfind('<script>'); e=idx.rfind('</script>')+len('</script>')
idx=idx[:k]+shell_js+idx[e:]
idx=idx.replace('nav button[data-g=online] .lbl{display:inline}\nnav button[data-g=online]{flex:1.6}','')
idx=idx.replace('.lbl{display:none}@media(min-width:640px){.lbl{display:inline}}','.lbl{display:none}@media(min-width:520px){.lbl{display:inline}}')
open(f'{OUT}/index.html','w').write(idx)
print('index ok', 'supabase' in idx, 'online' in idx)
