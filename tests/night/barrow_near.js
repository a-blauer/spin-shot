await awake(); await go('m_swat',[1,0],[1.0,1.1,1.3],[0,-500],null); await go('m_bite',[1],[1.02,1.15],[0,1000],null);
await act(2); await go('m_bird',[1],[1.55,1.62,1.7],[200,-500],null); await act(3); await go('m_reach',[1,1],[0.95,1.1],[-300,-900],null);
return 1;
