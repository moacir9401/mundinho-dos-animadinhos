export default function SceneBackground() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="scene__sun" />
      <div className="scene__cloud scene__cloud--1" />
      <div className="scene__cloud scene__cloud--2" />
      <div className="scene__cloud scene__cloud--3" />
      <div className="scene__rainbow">
        <span />
        <span />
        <span />
      </div>
      <div className="scene__hill scene__hill--back" />
      <div className="scene__hill scene__hill--mid" />
      <div className="scene__hill scene__hill--front" />
      <span className="scene__flower scene__flower--1">🌼</span>
      <span className="scene__flower scene__flower--2">🌷</span>
      <span className="scene__flower scene__flower--3">🌻</span>
      <span className="scene__butterfly">🦋</span>
    </div>
  )
}
