import re
s=open('../bk/ic.py').read(); a=s.index('N="""'); b=s.index('""".split')
n=open('/home/claude/fz/miss.txt').read().split('\n')
exec(s[:a]+'N="""'+'|'.join(x.replace('_',' ').capitalize() for x in n)+'|Doctor|Man in tuxedo|Man bald|Older person|Person beard|Teacher|Backpack|Factory worker|Health worker|Office worker|School|Cook|Man cook|Oncoming automobile|Speech balloon|Megaphone|Black cat|Open mailbox with raised flag'+s[b:])
