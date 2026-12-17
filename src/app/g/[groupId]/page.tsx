"use client";

import { useGroupData } from '@/hooks/useGroupData';
import { useAuth } from '@/hooks/useAuth';
import Leaderboard from '@/components/Leaderboard';
import RankingForm from '@/components/RankingForm';
import TeamGenerator from '@/components/TeamGenerator';
import ManualRebalance from "@/components/ManualRebalance";
import BenchSubstitutions from "@/components/BenchSubstitutions";
import GroupSettingsPanel from '@/components/GroupSettingsPanel';
import AuthModal from '@/components/AuthModal';
import HelpModal from '@/components/HelpModal';
import FirstVisitGuideBanner from '@/components/FirstVisitGuideBanner';
import { addPlayerToGroup, removePlayerFromGroup, addGuestToGroup, submitRanking, claimPlayer } from '@/lib/firestore';
import { useState, use } from 'react';
import { Users, Trophy, ClipboardList, RefreshCw, Settings, LogIn, Share2, LogOut, Home, HelpCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function GroupPage({ params }: { params: Promise<{ groupId: string }> }) {
  // Next.js 15 requires unwrapping params with use()
  const resolvedParams = use(params);
  const groupId = resolvedParams.groupId;
  
  const { group, players, rankings, loading, error, calculateScores, getRankingForRater } = useGroupData(groupId);
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'teams' | 'rebalance' | 'subs' | 'players_rank' | 'leaderboard' | 'settings'>('teams');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [whiteTeamIds, setWhiteTeamIds] = useState<Set<string>>(new Set());
  const [blackTeamIds, setBlackTeamIds] = useState<Set<string>>(new Set());
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const router = useRouter();

  if (loading) return <div className="min-h-screen flex items-center justify-center font-bold text-xl" dir="rtl">טוען קבוצה...</div>;
  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center bg-slate-50" dir="rtl">
        <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
        <div className="font-bold text-xl text-red-600">שגיאה בטעינת הקבוצה</div>
        <p className="text-sm text-slate-500 max-w-md">{error}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            onClick={() => window.location.reload()}
            className="bg-slate-800 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-slate-700"
          >
            נסה שוב
          </button>
          <button
            onClick={() => router.push('/')}
            className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-xl font-bold text-sm hover:bg-slate-100 flex items-center gap-2"
          >
            <Home size={16} /> לדף הקבוצות
          </button>
          {!user && (
            <button
              onClick={() => setShowAuthModal(true)}
              className="bg-blue-100 text-blue-700 px-4 py-2 rounded-xl font-bold text-sm hover:bg-blue-200 flex items-center gap-2"
            >
              <LogIn size={16} /> התחבר
            </button>
          )}
        </div>
      </div>
    );
  }
  if (!group) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center bg-slate-50" dir="rtl">
        <div className="font-bold text-xl text-red-600">קבוצה לא נמצאה!</div>
        <button
          onClick={() => router.push('/')}
          className="bg-slate-800 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-slate-700 flex items-center gap-2"
        >
          <Home size={16} /> לדף הקבוצות
        </button>
      </div>
    );
  }

  const scores = calculateScores();
  const isAdmin = user ? group.admins.includes(user.uid) : false;
  
  // Settings checks
  const canSeeRankings = group.settings.showRanking || isAdmin;
  const requireLoginToRank = group.settings.requireLoginToRank;
  const canAddPlayers = !group.settings.strictAdmin || isAdmin;

  // Handle player claim
  const handleClaimAndRank = async (raterId: string, rankedIds: string[]): Promise<boolean> => {
    try {
      if (user) {
        // Check if user already claimed someone
        const existingClaim = players.find(p => p.claimedByUserId === user.uid);
        if (!existingClaim) {
          // Claim this player before submitting ranking
          await claimPlayer(groupId, raterId, user.uid);
        } else if (existingClaim.id !== raterId) {
          toast.error("אתה כבר משויך לשחקן אחר בקבוצה זו.");
          return false;
        }
      }
      
      // Save to local storage for anonymous users or fast memory
      if (!user) {
        localStorage.setItem(`kochot_${groupId}_raterId`, raterId);
      }
      
      await submitRanking(groupId, raterId, rankedIds);
      return true;
    } catch (err) {
      console.error('Failed to save ranking:', err);
      toast.error('שגיאה בשמירת הדירוג.');
      return false;
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('קישור הועתק!');
  };

  return (
    <div className="min-h-screen p-2 md:p-6 font-sans bg-slate-50 text-slate-800" dir="rtl">
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      <HelpModal isOpen={showHelpModal} onClose={() => setShowHelpModal(false)} defaultGuideId={activeTab} />
      <div className="max-w-3xl mx-auto">
        <header className="mb-6 mt-4 flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="text-center sm:text-right">
            <h1 className="text-3xl font-extrabold text-slate-800 mb-1">{group.name}</h1>
            <div className="text-sm text-slate-500 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2">
              <span>{players.length} שחקנים רשומים</span>
              <div className="flex items-center gap-2">
                <span className="bg-slate-100 text-slate-400 px-1.5 rounded text-xs font-mono">v1.13</span>
                <a href="mailto:erezbashan@gmail.com?subject=משוב על מערכת כוחות" className="text-blue-500 hover:text-blue-700 text-xs font-bold underline">
                  שלח משוב
                </a>
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap justify-center gap-2">
            <button onClick={() => setShowHelpModal(true)} className="bg-slate-100 text-slate-700 px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 hover:bg-slate-200 text-sm">
              <HelpCircle size={16} /> עזרה
            </button>
            <button onClick={copyLink} className="bg-slate-100 text-slate-700 px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-200 text-sm">
              <Share2 size={16} /> שתף
            </button>
            {!user ? (
              <button onClick={() => setShowAuthModal(true)} className="bg-blue-100 text-blue-700 px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-200 text-sm">
                <LogIn size={16} /> התחבר
              </button>
            ) : (
              <>
                <button onClick={() => router.push('/')} className="bg-slate-800 text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-700 text-sm">
                  לקבוצות שלי
                </button>
                <button onClick={signOut} className="bg-red-50 text-red-600 px-3 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-red-100 text-sm" title="התנתק">
                  <LogOut size={16} />
                </button>
              </>
            )}
          </div>
        </header>

        <div className="flex justify-center mb-6 overflow-x-auto p-1 hide-scrollbar">
          <div className="flex bg-white rounded-xl shadow-sm p-1.5 min-w-max border border-slate-200 gap-1">
            <button 
              onClick={() => setActiveTab('teams')}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'teams' ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <Users size={20} />
              <span>עשה כוחות</span>
            </button>
            
            <button 
              onClick={() => setActiveTab('rebalance')}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'rebalance' ? 'bg-teal-50 text-teal-700' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <RefreshCw size={20} />
              <span>איזון מחדש</span>
            </button>

            <button 
              onClick={() => setActiveTab('subs')}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'subs' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <Users size={20} />
              <span>עליה מהספסל</span>
            </button>

            <button 
              onClick={() => setActiveTab('players_rank')}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'players_rank' ? 'bg-fuchsia-50 text-fuchsia-700' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <ClipboardList size={20} />
              <span>שחקנים</span>
            </button>

            {canSeeRankings && (
              <button 
                onClick={() => setActiveTab('leaderboard')}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'leaderboard' ? 'bg-amber-50 text-amber-700' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <Trophy size={20} />
                <span>מובילים</span>
              </button>
            )}

            {isAdmin && (
              <button 
                onClick={() => setActiveTab('settings')}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'settings' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <Settings size={20} />
                <span>הגדרות קבוצה</span>
              </button>
            )}
          </div>
        </div>

        <FirstVisitGuideBanner
          guideId={activeTab}
          onWatch={() => setShowHelpModal(true)}
        />

        <main className="pb-20">
          {activeTab === 'teams' && <TeamGenerator scores={scores} showScores={canSeeRankings} onAddGuest={(name, score) => addGuestToGroup(groupId, name, score)} onRemoveGuest={(id) => removePlayerFromGroup(groupId, id)} selectedIds={selectedIds} onChangeSelectedIds={setSelectedIds} onTeamsGenerated={(w, b) => { setWhiteTeamIds(w); setBlackTeamIds(b); }} />}
          {activeTab === 'rebalance' && <ManualRebalance scores={scores} showScores={canSeeRankings} onAddGuest={(name, score) => addGuestToGroup(groupId, name, score)} onRemoveGuest={(id) => removePlayerFromGroup(groupId, id)} whiteTeamIds={whiteTeamIds} blackTeamIds={blackTeamIds} onChangeTeams={(w, b) => { setWhiteTeamIds(w); setBlackTeamIds(b); }} />}
          {activeTab === 'subs' && <BenchSubstitutions scores={scores} showScores={canSeeRankings} onAddGuest={(name, score) => addGuestToGroup(groupId, name, score)} onRemoveGuest={(id) => removePlayerFromGroup(groupId, id)} whiteTeamIds={whiteTeamIds} blackTeamIds={blackTeamIds} onChangeTeams={(w, b) => { setWhiteTeamIds(w); setBlackTeamIds(b); }} />}
          {activeTab === 'players_rank' && (
            <RankingForm 
              groupId={groupId}
              players={players} 
              onSubmitRanking={handleClaimAndRank} 
              getRankingForRater={getRankingForRater} 
              requireLogin={requireLoginToRank}
              user={user}
              onAddPlayer={(name) => addPlayerToGroup(groupId, name)}
              onRemovePlayer={(playerId) => removePlayerFromGroup(groupId, playerId)}
              canAdd={canAddPlayers}
              isAdmin={isAdmin}
            />
          )}
          {activeTab === 'leaderboard' && canSeeRankings && (
            <Leaderboard scores={scores} />
          )}
          {activeTab === 'settings' && isAdmin && (
            <GroupSettingsPanel group={group} rankings={rankings} players={players} groupId={groupId} />
          )}
        </main>
      </div>
    </div>
  );
}
