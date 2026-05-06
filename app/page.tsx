'use client';

import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import WarRoom from '../components/WarRoom';
import MissionControl from '../components/MissionControl';
import KanbanBoard from '../components/Kanban';
import ComingSoon from '../components/ComingSoon';
import HermesView from '../components/HermesView';
import DemoBanner from '../components/DemoBanner';

const views: Record<string, React.ReactNode> = {
  warroom:  <WarRoom />,
  mission:  <MissionControl />,
  kanban:   <KanbanBoard />,
  analytics:<ComingSoon view="Analytics" />,
  graph:    <ComingSoon view="Graph View" />,
  hermes:   <HermesView />,
};

export default function Home() {
  const [active, setActive] = useState('warroom');

  return (
    <>
      <DemoBanner />
      <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#121212', paddingTop: '41px' }}>
        <Sidebar active={active} setActive={setActive} />
        <main style={{ flex: 1, marginLeft: '220px', overflow: 'hidden' }}>
          {views[active]}
        </main>
      </div>
    </>
  );
}
