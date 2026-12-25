import WaterScene from './WaterScene'
import styles from './WaterScene.module.css'

/** Puts a sign-in style page above the water. */
export default function WaterStage({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.stage}>
      {children}
      <WaterScene />
    </div>
  )
}
