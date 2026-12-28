#!/bin/bash
# final pictures, most wanted first
P=/opt/bl/v/bin/python; G=/home/claude/asli/gen; O=/home/claude/asli/out/lay; mkdir -p $O; W=8192
lay(){ d=$O/$1_$2_${3//,/-}; [ -f $d/ok ] && return; $P $G/layers.py -- $1 $2 $W $4 $d $3 >> /tmp/q.log 2>&1 && touch $d/ok; echo "$(date +%T) DONE $1 $2 $3" >> /tmp/qdone.log; }
roof(){ d=/home/claude/asli/out/roof; [ -f $d/own_$1.png ] && return; $P $G/roof.py -- $1 2048 $2 $d >> /tmp/q.log 2>&1; echo "$(date +%T) DONE roof $1" >> /tmp/qdone.log; }
while pgrep -f mkpeople.py >/dev/null; do sleep 3; done
lay day lahore tow,mid 16; lay day lahore far 16; roof day 40
roof day 40; lay fire multan tow,mid 16; lay fire lahore far 16; roof fire 32
lay night lahore tow,mid 24; lay night lahore far 20; roof night 40
lay eve pahar tow,mid 16; lay eve pahar far 16; roof eve 32
lay morn lahore tow,mid 16; lay morn lahore far 16; roof morn 32
lay rain lahore tow,mid 16; lay rain lahore far 16; roof rain 32
roof night 40; lay day pindi far 16; lay day sahil mid,far 16; lay day multan far 16; lay day khet mid,far 16; lay day barf mid,far 16
echo "$(date +%T) ALL" >> /tmp/qdone.log
