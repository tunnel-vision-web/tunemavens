import React from 'react'
import { Link } from 'react-router-dom'
import {
  RiMusic2Fill,
  RiMicFill,
  RiAlbumFill,
  RiDiscFill,
  RiFilmFill,
  RiRadio2Fill,
  RiMegaphoneFill,
  RiHeadphoneFill,
  RiFundsBoxFill,
  RiShareLine,
  RiArrowRightLine,
} from 'react-icons/ri'
import { useRegion } from '../../RegionContext.jsx'
import PageHeader from '../../components/common/PageHeader.jsx'
import SEO from '../../components/common/SEO.jsx'
import perfectForHeaderImg from '../../assets/images/perfect_for_header.png'
import perfectForHeaderWesternImg from '../../assets/images/perfect_for_header_western.png'

export default function PerfectForPageView() {
  const { language } = useRegion()
  const isSw = language === 'sw' || language === 'ki'

  const groups = [
    {
      id: 'make-music',
      title: isSw ? 'Tengeneza muziki' : 'Make music',
      personas: [
        {
          key: 'creator',
          title: isSw ? 'Wasanii na watayarishaji' : 'Artists and producers',
          promise: isSw
            ? 'Pakia muziki wako na ulipwe, ukiwa na migawanyo iliyopangwa.'
            : 'Upload your music and get paid, with splits sorted.',
          cta: isSw ? 'Jiunge kama msanii' : 'Join as an artist',
          registerTo: '/register?role=creator',
          learnTo: '/for/creator',
          accent: '#22d3ee',
          Icon: RiMusic2Fill,
        },
        {
          key: 'podcaster',
          title: isSw ? 'Watangazaji wa podikasti' : 'Podcasters',
          promise: isSw
            ? 'Chapisha kipindi chako na upate wafadhili.'
            : 'Publish your show and find sponsors.',
          cta: isSw ? 'Anzisha kipindi chako' : 'Start your show',
          registerTo: '/register?role=podcaster',
          learnTo: '/for/podcaster',
          accent: '#00f2fe',
          Icon: RiMicFill,
        },
        {
          key: 'label',
          title: isSw ? 'Lebo za rekodi' : 'Labels',
          promise: isSw
            ? 'Simamia wasanii wako na katalogi yako mahali pamoja.'
            : 'Manage your artists and catalog in one place.',
          cta: isSw ? 'Jiunge kama lebo' : 'Join as a label',
          registerTo: '/register?role=label',
          learnTo: '/for/label',
          accent: '#a855f7',
          Icon: RiAlbumFill,
        },
        {
          key: 'dj',
          title: 'DJs',
          promise: isSw
            ? 'Pata muziki wa seti zako ukiwa na vibali vilivyopangwa.'
            : 'Get music for your sets with clearances sorted.',
          cta: isSw ? 'Jiunge kama DJ' : 'Join as a DJ',
          registerTo: '/register?role=dj',
          learnTo: '/for/dj',
          accent: '#14b8a6',
          Icon: RiDiscFill,
        },
      ],
    },
    {
      id: 'use-music',
      title: isSw ? 'Tumia muziki' : 'Use music',
      personas: [
        {
          key: 'supervisor',
          title: isSw ? 'Wasimamizi wa muziki' : 'Music supervisors',
          promise: isSw
            ? 'Tuma ombi la muziki na upate nyimbo za kutoa leseni.'
            : 'Post a music request and get tracks to license.',
          cta: isSw ? 'Jiunge kama msimamizi' : 'Join as a supervisor',
          registerTo: '/register?role=supervisor',
          learnTo: '/for/supervisor',
          accent: '#f59e0b',
          Icon: RiFilmFill,
        },
        {
          key: 'media_house',
          title: isSw ? 'Vyombo vya habari' : 'Media houses',
          promise: isSw
            ? 'Pata muziki ulioidhinishwa kwa matangazo yako.'
            : 'Get cleared music for your broadcasts.',
          cta: isSw ? 'Jiunge kama chombo cha habari' : 'Join as a media house',
          registerTo: '/register?role=media-house',
          learnTo: '/for/media-house',
          accent: '#0ea5e9',
          Icon: RiRadio2Fill,
        },
        {
          key: 'corporate',
          title: isSw ? 'Chapa na biashara' : 'Brands',
          promise: isSw
            ? 'Fadhili muziki na uwafikie wasikilizaji kupitia sauti.'
            : 'Sponsor music and reach listeners in audio.',
          cta: isSw ? 'Jiunge kama chapa' : 'Join as a brand',
          registerTo: '/register?role=corporate',
          learnTo: '/for/corporate',
          accent: '#ef4444',
          Icon: RiMegaphoneFill,
        },
      ],
    },
    {
      id: 'listen',
      title: isSw ? 'Sikiliza' : 'Listen',
      personas: [
        {
          key: 'consumer',
          title: isSw ? 'Wasikilizaji' : 'Listeners',
          promise: isSw
            ? 'Sikiliza muziki na uwatuze wasanii unaowapenda.'
            : 'Stream music and tip the artists you love.',
          cta: isSw ? 'Jiunge bure' : 'Join free',
          registerTo: '/register?role=consumer',
          learnTo: '/for/consumer',
          accent: '#10b981',
          Icon: RiHeadphoneFill,
        },
      ],
    },
    {
      id: 'invest',
      title: isSw ? 'Wekeza' : 'Invest',
      personas: [
        {
          key: 'vc',
          title: isSw ? 'Wawekezaji' : 'Investors',
          promise: isSw
            ? 'Gharamia ziara na miradi ya wasanii.'
            : 'Fund tours and artist projects.',
          cta: isSw ? 'Omba mwaliko' : 'Request an invite',
          registerTo: '/for/vc#inquiry',
          learnTo: '/for/vc',
          accent: '#10b981',
          Icon: RiFundsBoxFill,
        },
      ],
    },
    {
      id: 'earn',
      title: isSw ? 'Pata mapato' : 'Earn',
      personas: [
        {
          key: 'affiliate',
          title: isSw ? 'Pata kwa kupendekeza' : 'Earn by referring',
          promise: isSw
            ? 'Shiriki TuneMavens na ulipwe watu wanapojiunga au kununua.'
            : 'Share TuneMavens and get paid when people join or buy.',
          cta: isSw ? 'Pata kiungo changu' : 'Get my link',
          registerTo: '/affiliates?action=apply',
          learnTo: '/affiliates',
          accent: '#22d3ee',
          Icon: RiShareLine,
        },
      ],
    },
  ]

  return (
    <div style={{ minHeight: '85vh', background: 'var(--bg, #060813)', color: 'var(--tx, #f8fafc)' }}>
      <SEO
        title={isSw ? 'Jiunge na TuneMavens kama…' : 'Join TuneMavens as…'}
        description="Choose your role on TuneMavens and create your account in minutes."
      />
      <PageHeader
        title={isSw ? 'Jiunge na TuneMavens kama…' : 'Join TuneMavens as…'}
        subtitle={
          isSw
            ? 'Chagua jukumu lako hapa chini ili ufungue akaunti yako.'
            : 'Pick your role below to create your account, or read how it works first.'
        }
        bgImage={perfectForHeaderImg}
        bgImageWestern={perfectForHeaderWesternImg}
        breadcrumb={isSw ? 'Jiunge' : 'Join'}
      />

      <div className="container" style={{ paddingTop: '12px', paddingBottom: '80px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
          {groups.map((group) => (
            <section key={group.id} aria-labelledby={`group-${group.id}`}>
              <h2
                id={`group-${group.id}`}
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'var(--mu, #94a3b8)',
                  margin: '0 0 14px 0',
                }}
              >
                {group.title}
              </h2>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                  gap: '16px',
                }}
              >
                {group.personas.map(({ key, title, promise, cta, registerTo, learnTo, accent, Icon }) => (
                  <div
                    key={key}
                    data-testid={`for-tile-${key}`}
                    className="glass-panel glass-panel-hover"
                    style={{
                      borderRadius: 'var(--r, 4px)',
                      padding: '22px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '18px',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: 'var(--r, 4px)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: `${accent}18`,
                          border: `1px solid ${accent}40`,
                          color: accent,
                          marginBottom: '12px',
                        }}
                      >
                        <Icon size={20} />
                      </div>
                      <h3
                        style={{
                          fontFamily: "'Outfit', sans-serif",
                          margin: '0 0 6px 0',
                          fontSize: '18px',
                          fontWeight: 800,
                          color: '#ffffff',
                        }}
                      >
                        {title}
                      </h3>
                      <p style={{ margin: 0, fontSize: '14px', color: 'var(--mu, #94a3b8)', lineHeight: 1.5 }}>
                        {promise}
                      </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <Link
                        to={registerTo}
                        data-testid={`for-cta-${key}`}
                        className="btn"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          padding: '10px 16px',
                          borderRadius: 'var(--r, 4px)',
                          background: accent,
                          color: '#060813',
                          fontFamily: "'Outfit', sans-serif",
                          fontWeight: 700,
                          fontSize: '13px',
                          textDecoration: 'none',
                        }}
                      >
                        <span>{cta}</span>
                        <RiArrowRightLine size={15} />
                      </Link>
                      <Link
                        to={learnTo}
                        data-testid={`for-learn-${key}`}
                        style={{
                          fontSize: '13px',
                          color: 'var(--mu, #94a3b8)',
                          textDecoration: 'underline',
                          textUnderlineOffset: '3px',
                          alignSelf: 'flex-start',
                        }}
                      >
                        {isSw ? 'Jifunze zaidi' : 'Learn more'}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
