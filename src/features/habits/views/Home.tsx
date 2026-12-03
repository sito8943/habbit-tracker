import { HabitForm, HabitList } from "../components";
import { useHomeView } from "../hooks";
import "./styles.css";

const Home = () => {
  const { selectedDate, doneCount, totalHabits } = useHomeView();

  return (
    <>
      <h2 className="home__subtitle">
        {selectedDate} — {doneCount}/{totalHabits} done
      </h2>
      <HabitList />
      <HabitForm />
    </>
  );
};

export default Home;
