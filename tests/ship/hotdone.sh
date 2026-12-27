#!/bin/bash
# after shipping: the working build goes back to /tmp/fldist
if [ -d /tmp/fldist_wip ]; then rm -rf /tmp/fldist; mv /tmp/fldist_wip /tmp/fldist; fi; echo done
